// Test process only: emulate Neon SELECT responses from a public-only snapshot.
// Production application code never imports this module.
const fs = require('node:fs');
const path = require('node:path');
const location = process.env.PHASE2_SNAPSHOT || path.join(__dirname, '../node_modules/.cache/phase2/published-database.json');
const rows = fs.existsSync(location) ? JSON.parse(fs.readFileSync(location, 'utf8')) : [];
const original = global.fetch;
const keys = { id:'id', university_name:'universityName', country:'country', level:'level', field:'field', tuition_amount:'tuitionAmount', tuition_currency:'tuitionCurrency', intake_months:'intakeMonths', requirements:'requirements', scholarship_info:'scholarshipInfo', is_published:'isPublished', updated_at:'updatedAt' };
function result({query, params = []}) {
  if (!/^\s*select\b/i.test(query)) throw new Error('Isolated QA blocks non-SELECT SQL.');
  let data = /from "?programs"?/i.test(query) ? rows.filter((r) => !/"country" <>/.test(query) || r.country !== 'china') : [];
  const idParameter = query.match(/"id" = \$(\d+)/);
  if (idParameter) data = data.filter((r) => r.id === params[Number(idParameter[1]) - 1]);
  const idParams = params.filter((value) => /^[0-9a-f-]{36}$/.test(String(value)));
  if (/"id" in/.test(query) && idParams.length) data = data.filter((r) => idParams.includes(r.id));
  const fields = query.slice(query.toLowerCase().indexOf('select')+6,query.toLowerCase().indexOf(' from ')).split(',').map((part) => part.match(/"([a-z_]+)"\s*$/)?.[1] ?? part.trim());
  const output = data.map((r) => fields.map((field) => { const value = r[keys[field]] ?? null; return Array.isArray(value) ? `{${value.map((v)=>JSON.stringify(v)).join(',')}}` : value === null ? null : field === 'is_published' ? (value?'t':'f') : String(value); }));
  return { fields:fields.map((name)=>({name,dataTypeID:name==='intake_months'?1009:name==='is_published'?16:25})), rows:output, rowCount:output.length, command:'SELECT' };
}
global.fetch = async (input, init) => {
  const url = String(input?.url ?? input);
  if (/\/sql(?:\?|$)/.test(url)) {
    if (!/localhost|phase2\.invalid/.test(url)) throw new Error('Isolated QA refuses remote database requests.');
    const body=JSON.parse(init.body);
    return new Response(JSON.stringify(body.queries ? {results:body.queries.map(result)} : result(body)), {status:200,headers:{'content-type':'application/json'}});
  }
  return original(input,init);
};
