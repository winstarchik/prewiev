# Verified source data

`catalog_master_v4.json` is a byte-for-byte copy of the owner-provided v4
catalog source. It is the sole source for confirmed product content and is not
public catalog content.

- All current records are `NEEDS_REVIEW` and must remain hidden from public
  catalog and checkout queries.
- Do not fill gaps by inference. SEO fields and product alt text were not
  supplied in v4 and remain pending owner review.
- Prices are represented as integer minor units (`price_minor`) in business
  logic. The duplicate UAH fields are retained solely because they are present
  in the source evidence.
