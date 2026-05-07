const investors = require("../models/inverstor");
const { db } = require("../utility/dbManager");

const createInvestor = (req, res) => {
  const { first_name, last_name, email, phone_number, pan_number, password } = req.body;

  db.get(
    `SELECT * FROM investors WHERE pan_number = ?`,
    [pan_number],
    (err, row) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Database error",
          error: err.message,
        });
      }

      if (row) {
        return res.status(400).json({
          success: false,
          message: "PAN number already exists",
        });
      }

      db.run(
        `
        INSERT INTO investors (
          first_name,
          last_name,
          email,
          phone_number,
          pan_number,
          password
        )
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [first_name, last_name, email, phone_number, pan_number, password],

        function (err) {
          if (err) {
            return res.status(500).json({
              success: false,
              message: "Error creating investor",
              error: err.message,
            });
          }

          return res.status(201).json({
            success: true,
            message: "Investor created successfully",
            investor_id: this.lastID,
          });
        },
      );
    },
  );
};

const getInvestorById = (req, res) => {
  const { investorId } = req.params;
  db.get(
    `
        SELECT * FROM investors
        WHERE investor_id = ?
        `,
    [investorId],

    (err, row) => {
      if (err) {
        return res.status(500).json({
          message: "Database error",
        });
      }

      if (!row) {
        return res.status(404).json({
          message: "Investor not found",
        });
      }
      return res.status(200).json(row);
    },
  );
};

const getHoldings = (req, res) => {
  const { investorId } = req.params;

  db.all(
    `
        SELECT
            mf.fund_name,
            ROUND(SUM(t.units_purchased), 2) AS total_units,
            mf.current_nav,
            ROUND(
                SUM(t.units_purchased) * mf.current_nav,
                2
            ) AS current_value

        FROM investors i

        JOIN portfolios p
            ON p.investor_id = i.investor_id

        JOIN sip s
            ON s.portfolio_id = p.portfolio_id

        JOIN investment_transactions t
            ON t.sip_id = s.sip_id

        JOIN mutual_funds mf
            ON mf.fund_id = s.fund_id

        WHERE i.investor_id = ?

        GROUP BY
            mf.fund_id,
            mf.fund_name,
            mf.current_nav
        `,
    [investorId],

    (err, rows) => {
      if (err) {
        console.error(err);

        return res.status(500).json({
          message: "Database error",
        });
      }

      if (rows.length === 0) {
        return res.status(404).json({
          message: "No holdings found",
        });
      }

      return res.status(200).json({
        message: "Holdings fetched successfully",
        data: rows,
      });
    },
  );
};

const getNetWorth = (req, res) => {
  const { investorId } = req.params;

  db.get(
    `
        SELECT
            i.first_name,
            i.last_name,

            ROUND(
                SUM(
                    t.units_purchased * mf.current_nav
                ),
                2
            ) AS net_worth

        FROM investors i

        JOIN portfolios p
            ON p.investor_id = i.investor_id

        JOIN sip s
            ON s.portfolio_id = p.portfolio_id

        JOIN investment_transactions t
            ON t.sip_id = s.sip_id

        JOIN mutual_funds mf
            ON mf.fund_id = s.fund_id

        WHERE i.investor_id = ?
        `,
    [investorId],

    (err, row) => {
      if (err) {
        console.error(err);

        return res.status(500).json({
          message: "Database error",
        });
      }

      if (!row || row.net_worth === null) {
        return res.status(404).json({
          message: "No net worth found",
        });
      }

      return res.status(200).json({
        message: "Net worth fetched successfully",
        data: row,
      });
    },
  );
};

const loginUser = (req, res) => {
  const { email, password } = req.body;
  let result = investors.loginUser(email, password);
  if (result) {
    return res.status(200).json(result);
  } else {
    return res.status(401).json({ message: "Invalid email or password" });
  }
};

const logoutUser = (req, res) => {
  const token = req.headers.authorization;
  const result = investors.logoutUser(token);
  if (result.status === 200) {
    return res.status(200).json(result);
  } else {
    return res.status(404).json(result);
  }
};

const getAllInvestors = (req, res) => {
  db.all(`SELECT * FROM investors`, [], (err, rows) => {
    if (err) {
      console.error("Error fetching investors:", err);

      return res.status(500).json({
        message: "Database error",
      });
    }

    return res.status(200).json({
      message: "Investors fetched successfully",
      data: rows,
    });
  });
};

module.exports = {
  loginUser,
  logoutUser,
  getAllInvestors,
  getHoldings,
  getNetWorth,
  createInvestor,
  getInvestorById,
};
