# Reuse assessment - can the page use this data? (PTO-122)

Written at the close of the registry second pass, chat 24, 11/13/2026. It rests on `site-registry.tsv`
(351 rows, 319 read). It records what sources say about reuse and what follows for a free, public,
non-commercial page. It is not legal advice, and Claude is not a lawyer.

## Short answer

The evidence suggests yes, on three conditions: each shipped entry is attested by a source in group
A, B or C below; nothing but the name and the date is taken from any source; and the page carries an
attribution list. The obstacle is not the licenses. It is that 8,726 of 10,015 current rows came from
calendarr, which grants nothing and attests nothing, so most entries have yet to be attested at all.

## What the sources allow

| group | terms | examples | what the page may do |
|---|---|---|---|
| A | no copyright, or waived | US federal pages and statutes (17 USC 105), Wikidata (CC0), Rijksoverheid (CC0), health.gov | use freely; credit is courtesy |
| B | open, credit required | UK OGL v3, France Licence Ouverte 2.0, Japan Cabinet Office (CC BY), Hebcal (CC BY 4.0), Finlex (CC BY 4.0), governo.it (CC BY 3.0), Australian Home Affairs (CC BY 3.0 AU), Hong Kong, Taiwan OGDL 1.0, India GODL datasets, HSE Ireland, ECB, Brazil Camara and Senado, vacanza/holidays (MIT) | use; list each in the attribution page |
| C | open, share-alike | date-holidays data (CC BY-SA 3.0), Wikipedia (CC BY-SA 4.0), OpenHolidays (ODbL 1.0) | use; the data file that includes it must carry the same kind of license |
| D | non-commercial only | canada.ca, gov.za, un.org (personal use, and it bars derived compilations) | cite as the attesting source and link; copy no text; see open question 1 |
| E | no derivatives | gov.br (CC BY-ND 3.0) | take the fact, cite the legal act, do not adapt the page |
| F | all rights reserved or reuse barred | every observance aggregator read, every API vendor, NYSE, NBA, PGA Tour, u.ae, IslamicFinder | finding aid and link target only; never the attesting source for a compiled list |
| G | rights claimed over the days themselves | Wellcat (80-plus days, copyright and trademark claimed), Finnish name days (licensed catalogue, upheld in court), paid registries (National Day Calendar, National Day Archives, National Today, holidaycalendar.io) | ask permission, or leave out |

## The four exposures, and what answers each

1. Copyright in a list. A name and a date are facts; 17 USC 103(b) limits protection in a compilation
   to what the compiler added. The risk is in copying a compiler's selection, order or wording
   wholesale. Answer: attest entry by entry from the originator; write our own text.
2. Terms of use. Most aggregators bar copying and scraping by contract, whatever copyright says.
   Answer: do not collect from them by script, and do not rely on them as the source.
3. The EU database right. It protects a substantial part of a database made with real investment,
   facts included, where the maker is in the EU (calendarr in Portugal, the feiertage sites in Austria).
   This is the open exposure on the current data. Answer: the same re-attestation; an entry confirmed
   from its originator no longer depends on the aggregator's database.
4. Share-alike. date-holidays already ships in the page, so attribution and share-alike apply now.
   Answer: license the data file separately from the MIT code (open question 2).

Trademarks are a lesser fifth: names such as National Day Calendar, Wellcat Holidays and league and
tournament names can be stated as facts but not used as branding.

## What this means for the build

- Tiers A and B (government act, founding organization) are safe to ship with a source link.
- Tier C (Wikipedia, Wikidata) is usable with share-alike, but the Wikipedia day lists are thinly cited
  and partly circular through aggregators, so each entry needs its own footnote followed.
- Tiers D and E (aggregator only, unattested) are the review queue and should not ship as attested.
- A paid-registry listing is not evidence of origin.
- Dates set by announcement (Islamic holidays, China's working weekends, exchange calendars) need a
  confirmed flag and a read date.

## Open questions for Lief

1. Does a donation button make the page commercial for the group D sources? Their terms do not say.
   The cautious course is to use D sources only as link targets for facts attested elsewhere, or to ask
   Canada and South Africa, who both give a contact for permission.
2. License for the data file. CC BY-SA 4.0 appears to be the simplest fit, since it accepts the
   CC BY-SA 3.0 material already shipped; ODbL data (OpenHolidays) would then be kept out or kept in a
   separate file. The code stays MIT.
3. Permission requests worth sending: Wellcat for its days; the UN if a UN-days list is wanted as a list.
