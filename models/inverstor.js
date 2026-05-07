const jwt = require('jsonwebtoken');
const db = require("../utility/dbManager").db;
let users = [
    {
        email: "amar@gmail.com",
        password: "amar@gmail.com",
    }
]

const secretKey = "secretKey123";
let invalidTokens = [];

const checkUserCredentials = (email, password) => {
    return users.find(user => user.email === email && user.password === password);
}

const loginUser = (email, password) => {
    const isUser = checkUserCredentials(email, password);
    if(isUser) {
        const token = signToken({email});
        isUser.isLoggedIn = true;
        return { message: "Login successful", token };
    } else {
        return null;
    }
}

const logoutUser = (token) => {
    if(token) {
        const decoded = verifyToken(token);
        console.log("Decoded token during logout:", decoded);
            if(decoded) {
                console.log("Decoded email during logout:", decoded.email);
                const user = users.find(user => user.email === decoded.email);
                if(user) {
                    user.isLoggedIn = false;
                    console.log("User logged out:", user.email);
                    invalidTokens.push(token);
                    return { message: "Logout successful", status: 200 };
                } else {
                    return { message: "User not found", status: 404 };
                }
        } else {
            return { message: "Token is required for logout", status: 400 };
        }
    }
}


const signToken = (payload) => {
    try {
        const token = jwt.sign(payload, secretKey, {
            expiresIn: "1h"
        });
        return token;
    } catch(err) {
        console.error("Error signing token:", err);
        return null;
    }
}

const verifyToken = (token) => {
    try {
        if(invalidTokens.find(invalidToken => invalidToken === token)) {
            return null;
        }
        const decoded = jwt.verify(token, secretKey);
        console.log("Decoded token at investor:", decoded);
        return decoded;
    } catch(err) {
        console.error("Error verifying token:", err);
        return null;
    }
}

const calculateNav = async (email) => {
    try {
        return new Promise((resolve, reject) => {

            db.all(
                `
                SELECT 
                    i.first_name,
                    i.last_name,
                    mf.fund_name,
                    SUM(t.units_purchased) AS total_units,
                    mf.current_nav,
                    SUM(t.units_purchased * mf.current_nav) AS current_value
                FROM investors i
                JOIN portfolios p
                    ON p.investor_id = i.investor_id
                JOIN sip s
                    ON s.portfolio_id = p.portfolio_id
                JOIN investment_transactions t
                    ON t.sip_id = s.sip_id
                JOIN mutual_funds mf
                    ON mf.fund_id = s.fund_id
                WHERE i.email = ?
                GROUP BY mf.fund_id
                `,
                [email],
                (err, rows) => {
                    if (err) {
                        console.error("Error calculating NAV:", err);
                        reject(err);
                    }
                    else {
                        resolve(rows);
                    }
                }
            );
        });

    }
    catch (e) {
        console.error("Error fetching NAV value:", e);
    }
};


module.exports = {
    loginUser,
    logoutUser,
    signToken,
    verifyToken,
    users,
    calculateNav
}