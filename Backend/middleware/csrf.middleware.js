const { doubleCsrfProtection } = require("../utils/csrf");

const csrfMiddleware = (req, res, next) => {
    if (req.authType === "bearer") {
        return next();
    }

    return doubleCsrfProtection(req, res, next);
};

module.exports = csrfMiddleware;