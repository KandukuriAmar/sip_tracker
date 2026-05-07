const { db } = require("../utility/dbManager");

const runAsync = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
        return;
      }

      resolve(this);
    });
  });

const getAsync = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
        return;
      }

      resolve(row);
    });
  });

const allAsync = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
        return;
      }

      resolve(rows);
    });
  });

const createSip = async (req, res) => {
  const {
    investor_id,
    portfolio_id,
    fund_id,
    sip_amount,
    sip_execution_date,
    sip_status = "ACTIVE",
  } = req.body;

  if (!investor_id || !portfolio_id || !fund_id || !sip_amount || !sip_execution_date) {
    return res.status(400).json({
      message: "investor_id, portfolio_id, fund_id, sip_amount, and sip_execution_date are required",
    });
  }

  try {
    await runAsync("BEGIN TRANSACTION");

    const investor = await getAsync("SELECT investor_id FROM investors WHERE investor_id = ?", [investor_id]);
    const portfolio = await getAsync(
      "SELECT portfolio_id FROM portfolios WHERE portfolio_id = ? AND investor_id = ?",
      [portfolio_id, investor_id],
    );
    const fund = await getAsync("SELECT fund_id FROM mutual_funds WHERE fund_id = ?", [fund_id]);

    if (!investor || !portfolio || !fund) {
      await runAsync("ROLLBACK");

      return res.status(404).json({
        message: "Invalid investor, portfolio, or fund reference",
      });
    }

    const result = await runAsync(
      `
      INSERT INTO sip (
        investor_id,
        portfolio_id,
        fund_id,
        sip_amount,
        sip_execution_date,
        sip_status
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [investor_id, portfolio_id, fund_id, sip_amount, sip_execution_date, sip_status],
    );

    await runAsync("COMMIT");

    return res.status(201).json({
      message: "SIP created successfully",
      sip_id: result.lastID,
    });
  } catch (err) {
    try {
      await runAsync("ROLLBACK");
    } catch (rollbackErr) {
      console.error("Rollback failed:", rollbackErr.message);
    }

    return res.status(500).json({
      message: "Error creating SIP",
      error: err.message,
    });
  }
};

const getSipById = async (req, res) => {
  const { sipId } = req.params;

  try {
    const sip = await getAsync(
      `
      SELECT
        s.*,
        i.first_name,
        i.last_name,
        i.email,
        p.portfolio_name,
        mf.fund_name,
        mf.fund_category,
        mf.current_nav,
        a.amc_name
      FROM sip s
      JOIN investors i ON i.investor_id = s.investor_id
      JOIN portfolios p ON p.portfolio_id = s.portfolio_id
      JOIN mutual_funds mf ON mf.fund_id = s.fund_id
      JOIN amc a ON a.amc_id = mf.amc_id
      WHERE s.sip_id = ?
      `,
      [sipId],
    );

    if (!sip) {
      return res.status(404).json({
        message: "SIP not found",
      });
    }

    return res.status(200).json({
      message: "SIP fetched successfully",
      data: sip,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Database error",
      error: err.message,
    });
  }
};

const processSip = async (req, res) => {
  const { sipId } = req.params;

  try {
    await runAsync("BEGIN TRANSACTION");

    const sip = await getAsync(
      `
      SELECT
        s.sip_id,
        s.investor_id,
        s.portfolio_id,
        s.fund_id,
        s.sip_amount,
        s.sip_status,
        mf.current_nav
      FROM sip s
      JOIN mutual_funds mf ON mf.fund_id = s.fund_id
      WHERE s.sip_id = ?
      `,
      [sipId],
    );

    if (!sip) {
      await runAsync("ROLLBACK");

      return res.status(404).json({
        message: "SIP not found",
      });
    }

    if (sip.sip_status !== "ACTIVE") {
      await runAsync("ROLLBACK");

      return res.status(400).json({
        message: "Only ACTIVE SIPs can be processed",
      });
    }

    const investedAmount = Number(sip.sip_amount);
    const navAtPurchase = Number(sip.current_nav);
    const unitsPurchased = investedAmount / navAtPurchase;
    const purchaseDate = new Date().toISOString().slice(0, 10);

    const transaction = await runAsync(
      `
      INSERT INTO investment_transactions (
        sip_id,
        investor_id,
        fund_id,
        invested_amount,
        nav_at_purchase,
        units_purchased,
        purchase_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        sip.sip_id,
        sip.investor_id,
        sip.fund_id,
        investedAmount,
        navAtPurchase,
        unitsPurchased,
        purchaseDate,
      ],
    );

    await runAsync("COMMIT");

    return res.status(201).json({
      message: "SIP processed successfully",
      transaction_id: transaction.lastID,
      invested_amount: investedAmount,
      nav_at_purchase: navAtPurchase,
      units_purchased: unitsPurchased,
      purchase_date: purchaseDate,
    });
  } catch (err) {
    try {
      await runAsync("ROLLBACK");
    } catch (rollbackErr) {
      console.error("Rollback failed:", rollbackErr.message);
    }

    return res.status(500).json({
      message: "Error processing SIP",
      error: err.message,
    });
  }
};

const getSipTransactions = async (req, res) => {
  const { sipId } = req.params;

  try {
    const transactions = await allAsync(
      `
      SELECT
        t.transaction_id,
        t.sip_id,
        t.investor_id,
        t.fund_id,
        mf.fund_name,
        t.invested_amount,
        t.nav_at_purchase,
        t.units_purchased,
        t.purchase_date
      FROM investment_transactions t
      JOIN mutual_funds mf ON mf.fund_id = t.fund_id
      WHERE t.sip_id = ?
      ORDER BY t.purchase_date DESC, t.transaction_id DESC
      `,
      [sipId],
    );

    return res.status(200).json({
      message: "SIP transactions fetched successfully",
      data: transactions,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Database error",
      error: err.message,
    });
  }
};

module.exports = {
  createSip,
  getSipById,
  processSip,
  getSipTransactions,
};