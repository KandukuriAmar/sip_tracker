const { db } = require("../utility/dbManager");

const createFund = (req, res) => {
  const { fund_name, fund_category, current_nav, amc_id } = req.body;

  db.run(
    `
        INSERT INTO mutual_funds (
            fund_name,
            fund_category,
            current_nav,
            amc_id
        )
        VALUES (?, ?, ?, ?)
        `,
      [fund_name, fund_category, current_nav, amc_id],

    function (err) {
      if (err) {
        return res.status(500).json({
          message: "Error creating fund",
          error: err.message,
        });
      }

      return res.status(201).json({
        message: "Fund created successfully",
        fund_id: this.lastID,
      });
    },
  );
};

const getAllFunds = (req, res) => {
  db.all(
    `
        SELECT * FROM mutual_funds
        `,
    [],

    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: "Database error",
        });
      }

      return res.status(200).json(rows);
    },
  );
};

const updateNAV = (req, res) => {
  const { fundId } = req.params;

  const { current_nav } = req.body;

  db.run(
    `
        UPDATE mutual_funds
        SET current_nav = ?
        WHERE fund_id = ?
        `,
    [current_nav, fundId],

    function (err) {
      if (err) {
        return res.status(500).json({
          message: "Database error",
          error: err.message,
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          message: "Fund not found",
        });
      }

      return res.status(200).json({
        message: "NAV updated successfully",
      });
    },
  );
};


module.exports = {
  createFund,
  getAllFunds,
  updateNAV
};