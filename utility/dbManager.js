const sql = require('sqlite3').verbose();

const db = new sql.Database("C:/Users/kandu_uhdlghl/SipAndPortfolioSystem", (err) => {
if(err) {
    console.error(err.message);
} else {
    console.log("Connected to the database.");
}
});

db.serialize(() => {
    db.run("PRAGMA foreign_keys = ON");

    db.exec(`
        CREATE TABLE IF NOT EXISTS amc (
            amc_id INTEGER PRIMARY KEY AUTOINCREMENT,
            amc_name VARCHAR(150) NOT NULL
        );

        CREATE TABLE IF NOT EXISTS investors (
            investor_id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name VARCHAR(100) NOT NULL,
            last_name VARCHAR(100) NOT NULL,
            email VARCHAR(150) UNIQUE NOT NULL,
            phone_number VARCHAR(20) UNIQUE NOT NULL,
            pan_number VARCHAR(20) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL
        );

        CREATE TABLE IF NOT EXISTS portfolios (
            portfolio_id INTEGER PRIMARY KEY AUTOINCREMENT,
            investor_id INTEGER NOT NULL,
            portfolio_name VARCHAR(100) NOT NULL,
            FOREIGN KEY (investor_id)
                REFERENCES investors(investor_id)
                ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS mutual_funds (
            fund_id INTEGER PRIMARY KEY AUTOINCREMENT,
            fund_name VARCHAR(200) NOT NULL,
            fund_category VARCHAR(100) NOT NULL,
            current_nav DECIMAL(12,4) NOT NULL,
            amc_id INTEGER NOT NULL,
            FOREIGN KEY (amc_id)
                REFERENCES amc(amc_id)
                ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS sip (
            sip_id INTEGER PRIMARY KEY AUTOINCREMENT,
            investor_id INTEGER NOT NULL,
            portfolio_id INTEGER NOT NULL,
            fund_id INTEGER NOT NULL,
            sip_amount DECIMAL(12,2) NOT NULL,
            sip_execution_date INT NOT NULL,
            sip_status TEXT CHECK (
                sip_status IN ('ACTIVE', 'PAUSED', 'CANCELLED')
            ) NOT NULL,
            FOREIGN KEY (investor_id)
                REFERENCES investors(investor_id)
                ON DELETE CASCADE,
            FOREIGN KEY (portfolio_id)
                REFERENCES portfolios(portfolio_id)
                ON DELETE CASCADE,
            FOREIGN KEY (fund_id)
                REFERENCES mutual_funds(fund_id)
                ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS investment_transactions (
            transaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
            sip_id INTEGER,
            investor_id INTEGER NOT NULL,
            fund_id INTEGER NOT NULL,
            invested_amount DECIMAL(12,2) NOT NULL,
            nav_at_purchase DECIMAL(12,4) NOT NULL,
            units_purchased DECIMAL(18,6) NOT NULL,
            purchase_date DATE NOT NULL,
            FOREIGN KEY (sip_id)
                REFERENCES sip(sip_id)
                ON DELETE SET NULL,
            FOREIGN KEY (investor_id)
                REFERENCES investors(investor_id)
                ON DELETE CASCADE,
            FOREIGN KEY (fund_id)
                REFERENCES mutual_funds(fund_id)
                ON DELETE CASCADE
        );
    `);

    db.get(`SELECT COUNT(*) AS count FROM amc`, [], (err, row) => {
        if (err || row.count > 0) {
            return;
        }

        const amcRows = [
            ["SBI Mutual Fund"],
            ["HDFC Mutual Fund"],
            ["ICICI Prudential Mutual Fund"],
            ["Axis Mutual Fund"],
            ["Kotak Mutual Fund"],
            ["Nippon India Mutual Fund"],
            ["Aditya Birla Sun Life Mutual Fund"],
            ["UTI Mutual Fund"],
            ["DSP Mutual Fund"],
            ["Franklin Templeton Mutual Fund"],
        ];

        amcRows.forEach((values) => {
            db.run(`INSERT INTO amc (amc_name) VALUES (?)`, values);
        });
    });

    db.get(`SELECT COUNT(*) AS count FROM investors`, [], (err, row) => {
        if (err || row.count > 0) {
            return;
        }

        const investorRows = [
            ["Amar", "Kumar", "amar1@gmail.com", "9876500001", "ABCDE1234A", "pass123"],
            ["Rahul", "Sharma", "rahul@gmail.com", "9876500002", "ABCDE1234B", "pass123"],
            ["Sneha", "Reddy", "sneha@gmail.com", "9876500003", "ABCDE1234C", "pass123"],
            ["Vikram", "Singh", "vikram@gmail.com", "9876500004", "ABCDE1234D", "pass123"],
            ["Priya", "Nair", "priya@gmail.com", "9876500005", "ABCDE1234E", "pass123"],
            ["Kiran", "Patel", "kiran@gmail.com", "9876500006", "ABCDE1234F", "pass123"],
            ["Anjali", "Mehta", "anjali@gmail.com", "9876500007", "ABCDE1234G", "pass123"],
            ["Rohit", "Verma", "rohit@gmail.com", "9876500008", "ABCDE1234H", "pass123"],
            ["Pooja", "Iyer", "pooja@gmail.com", "9876500009", "ABCDE1234I", "pass123"],
            ["Arjun", "Das", "arjun@gmail.com", "9876500010", "ABCDE1234J", "pass123"],
        ];

        investorRows.forEach((values) => {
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
                values,
            );
        });
    });

    db.get(`SELECT COUNT(*) AS count FROM portfolios`, [], (err, row) => {
        if (err || row.count > 0) {
            return;
        }

        const portfolioRows = [
            [1, "Retirement Portfolio"],
            [2, "Wealth Growth Portfolio"],
            [3, "Tax Saver Portfolio"],
            [4, "Long Term Investment"],
            [5, "Child Education Fund"],
            [6, "Balanced Portfolio"],
            [7, "High Return Portfolio"],
            [8, "Safe Investment Portfolio"],
            [9, "Future Planning Portfolio"],
            [10, "Monthly Income Portfolio"],
        ];

        portfolioRows.forEach((values) => {
            db.run(
                `INSERT INTO portfolios (investor_id, portfolio_name) VALUES (?, ?)`,
                values,
            );
        });
    });

    db.get(`SELECT COUNT(*) AS count FROM mutual_funds`, [], (err, row) => {
        if (err || row.count > 0) {
            return;
        }

        const fundRows = [
            ["SBI Bluechip Fund", "Equity", 75.4321, 1],
            ["HDFC Mid-Cap Opportunities Fund", "Equity", 120.5532, 2],
            ["ICICI Prudential Technology Fund", "Sectoral", 95.2145, 3],
            ["Axis Small Cap Fund", "Small Cap", 56.9987, 4],
            ["Kotak Emerging Equity Fund", "Mid Cap", 88.4567, 5],
            ["Nippon India Growth Fund", "Growth", 102.3345, 6],
            ["Aditya Birla Tax Relief 96", "ELSS", 67.8899, 7],
            ["UTI Flexi Cap Fund", "Flexi Cap", 145.7765, 8],
            ["DSP Equity Opportunities Fund", "Equity", 91.5566, 9],
            ["Franklin India Prima Fund", "Mid Cap", 80.2234, 10],
        ];

        fundRows.forEach((values) => {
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
                values,
            );
        });
    });

    db.get(`SELECT COUNT(*) AS count FROM sip`, [], (err, row) => {
        if (err || row.count > 0) {
            return;
        }

        const sipRows = [
            [1, 1, 1, 5000.00, 5, "ACTIVE"],
            [2, 2, 2, 3000.00, 10, "ACTIVE"],
            [3, 3, 3, 4000.00, 15, "PAUSED"],
            [4, 4, 4, 2500.00, 8, "ACTIVE"],
            [5, 5, 5, 6000.00, 20, "CANCELLED"],
            [6, 6, 6, 4500.00, 12, "ACTIVE"],
            [7, 7, 7, 3500.00, 18, "ACTIVE"],
            [8, 8, 8, 7000.00, 25, "PAUSED"],
            [9, 9, 9, 5500.00, 7, "ACTIVE"],
            [10, 10, 10, 8000.00, 30, "ACTIVE"],
        ];

        sipRows.forEach((values) => {
            db.run(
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
                values,
            );
        });
    });

    db.get(`SELECT COUNT(*) AS count FROM investment_transactions`, [], (err, row) => {
        if (err || row.count > 0) {
            return;
        }

        const transactionRows = [
            [1, 1, 1, 5000.00, 75.4321, 66.284521, "2026-01-05"],
            [2, 2, 2, 3000.00, 120.5532, 24.885302, "2026-01-10"],
            [3, 3, 3, 4000.00, 95.2145, 42.010222, "2026-01-15"],
            [4, 4, 4, 2500.00, 56.9987, 43.860650, "2026-01-08"],
            [5, 5, 5, 6000.00, 88.4567, 67.829913, "2026-01-20"],
            [6, 6, 6, 4500.00, 102.3345, 43.972973, "2026-01-12"],
            [7, 7, 7, 3500.00, 67.8899, 51.554945, "2026-01-18"],
            [8, 8, 8, 7000.00, 145.7765, 48.018580, "2026-01-25"],
            [9, 9, 9, 5500.00, 91.5566, 60.071683, "2026-01-07"],
            [10, 10, 10, 8000.00, 80.2234, 99.721530, "2026-01-30"],
        ];

        transactionRows.forEach((values) => {
            db.run(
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
                values,
            );
        });
    });
});

module.exports = { db };