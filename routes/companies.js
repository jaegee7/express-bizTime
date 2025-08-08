const express = require('express');
const db = require('../db');
const ExpressError = require('../expressError');
const router = new express.Router();

/** GET /companies => {companies: [{code, name}, ...]} */
router.get('/', async (req, res, next) => {
  try {
    const result = await db.query('SELECT code, name FROM companies ORDER BY name');
    return res.json({ companies: result.rows });
  } catch (err) { return next(err); }
});

/** GET /companies/:code => {company: {code, name, description, invoices:[id,...]}} */
router.get('/:code', async (req, res, next) => {
  try {
    const { code } = req.params;

    const cRes = await db.query(
      'SELECT code, name, description FROM companies WHERE code=$1',
      [code]
    );
    if (cRes.rows.length === 0) throw new ExpressError('Company not found', 404);

    const iRes = await db.query(
      'SELECT id FROM invoices WHERE comp_code=$1 ORDER BY id',
      [code]
    );

    const company = cRes.rows[0];
    company.invoices = iRes.rows.map(r => r.id);

    return res.json({ company });
  } catch (err) { return next(err); }
});

/** POST /companies {code, name, description} => {company: {code, name, description}} */
router.post('/', async (req, res, next) => {
  try {
    const { code, name, description } = req.body;
    const result = await db.query(
      'INSERT INTO companies (code, name, description) VALUES ($1,$2,$3) RETURNING code,name,description',
      [code, name, description]
    );
    return res.status(201).json({ company: result.rows[0] });
  } catch (err) { return next(err); }
});

/** PUT /companies/:code {name, description} => {company: {code, name, description}} */
router.put('/:code', async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const result = await db.query(
      'UPDATE companies SET name=$1, description=$2 WHERE code=$3 RETURNING code,name,description',
      [name, description, req.params.code]
    );
    if (result.rows.length === 0) throw new ExpressError('Company not found', 404);
    return res.json({ company: result.rows[0] });
  } catch (err) { return next(err); }
});

/** DELETE /companies/:code => {status:"deleted"} */
router.delete('/:code', async (req, res, next) => {
  try {
    const result = await db.query(
      'DELETE FROM companies WHERE code=$1 RETURNING code',
      [req.params.code]
    );
    if (result.rows.length === 0) throw new ExpressError('Company not found', 404);
    return res.json({ status: 'deleted' });
  } catch (err) { return next(err); }
});

module.exports = router;
