# Verified source data

These JSON files are byte-for-byte copies of the owner-provided drafts in
`GeraMedic_project_pack_v2.zip` (`data/products_draft.json` and
`data/bundles_courses_draft.json`). They are evidence inputs, not public catalog
content.

- All current records are `NEEDS_REVIEW` and must remain hidden from public
  catalog and checkout queries.
- Do not edit these files to fill gaps. Record missing owner data in the root
  `MISSING_DATA.md` and create a reviewed catalog revision through the admin
  workflow when the data is confirmed.
- Prices are represented as integer minor units (`price_minor`) in business
  logic. The duplicate UAH fields are retained solely because they are present
  in the source evidence.

