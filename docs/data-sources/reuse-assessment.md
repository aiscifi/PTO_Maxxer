# Reuse assessment - can the page use this data? (PTO-122)

Written at the close of chat 24, 11/13/2026; revised at the close of chat 25, 11/21/2026, after the origin
test, and at the open of chat 33, 11/21/2026, when the data thread was merged into the one thread. It rests on `site-registry.tsv` (351 rows, 319 read) and `origin-test/` (150 names). It records what sources say about reuse and what follows for a free, public,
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
| G | rights claimed over the days themselves | Wellcat (85 days, copyright and trademark claimed), Finnish name days (licensed catalogue, upheld in court), paid registries (National Day Calendar, National Day Archives, National Today, holidaycalendar.io) | ask permission, or leave out |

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

## What chat 25 added: who originated the days

Lief's position: aggregators originated few or none of the days, a list aggregator has no special claim,
governments cannot copyright, non-profits want to disseminate, and a free page is one more aggregator
unless a day is specifically copyrighted, in which case exclude it or ask.

The test supports the first part. Of 150 random calendarr names, none traced to calendarr; 90 traced to
a government, non-profit, individual, brand or tradition; 6 to a registry (5 Wellcat, 1 National Day
Calendar); 54 to nobody findable. Details and caveats: `origin-test/README.md`.

Where the position appears thin:

- A day is probably not copyrightable at all. A name, a date and the idea of observing it are a short
  phrase, a fact and an idea. A claim such as Wellcat's likely reaches its descriptions and its trademark,
  not the day. So asking permission is a courtesy and a risk reducer more than a legal need, and "has a
  copyright origin" is the wrong test for an entry. The useful test is whether the originator asserts
  anything: copyright, trademark, licensing fees or paid registration.
- An aggregator has no claim on an entry but may have one on its list: the selection and arrangement,
  its terms of use, and in the EU the database right. Taking 8,726 rows from one site is what those cover.
- No money charged is not a defense. It matters only for the group D non-commercial licenses.
- Governments not holding copyright is true of the US federal government only. Most others hold it and
  license openly, usually with credit.
- A search engine's "origins of" answer often draws on the aggregators. It suggests an outside origin;
  it does not attest one.

So origin matters mainly for two things: showing the day is real, and making each entry independent of
one compiler's list. Both point to the same work as before, entry-by-entry attestation.

Group G, refined by the test. Rights claimed or paid registration appeared on 14 of 150 names (9%; likely
5% to 15% of the list):

| claim | found | handling |
|---|---|---|
| Wellcat copyright and trademark | 5 in the sample; 76 of its 85 days are in the list | exclude or ask; contact address on its page |
| an individual's copyright claim | 1 (Pay a Compliment Day) | name and date as fact; link to the founder |
| trademark with licensing fees | 1 (Make the First Move Day) | state the name as fact; no branding, no "official" |
| paid registry listing | 6, National Day Calendar where named | not evidence of origin; attest from the brand or founder |
| created by a registry | 1 (National Connecticut Day) | finding aid only; exclude or attest elsewhere |

Unknown-origin days (36%) carry little copyright exposure on a name and a date. Their problem is
quality: some appear invented or garbled by aggregators, and nothing attests them.

## Open questions for Lief

The list of record for what waits on Lief is the root `STATE.md` ("Waiting on Lief", six items). The
five below are the reasoning behind its items 3, 4 and 6; the number in brackets is the STATE.md item.

1. [6] Does a donation button make the page commercial for the group D sources? Their terms do not say.
   The cautious course is to use D sources only as link targets for facts attested elsewhere, or to ask
   Canada and South Africa, who both give a contact for permission.
2. [6] License for the data file. CC BY-SA 4.0 appears to be the simplest fit, since it accepts the
   CC BY-SA 3.0 material already shipped; ODbL data (OpenHolidays) would then be kept out or kept in a
   separate file. The code stays MIT.
3. [4] Permission requests worth sending: Wellcat for its days; the UN if a UN-days list is wanted as a list.
4. [4] Claimed-rights days in general: exclude, or ask. The list is Wellcat's 76 plus whatever a full origin
   run and the three registries' founded-day lists turn up.
5. [3] Unknown-origin days: ship flagged as unattested, hold, or drop those that look invented.
