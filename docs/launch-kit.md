# Launch kit — Georgia Grew

Replace `LINK` with your GitHub Pages address once it's live (e.g. `https://giorgikuprashvili3.github.io/georgia-grew/`).

## CV bullets

Use the project title as a link: **Georgia Grew — Census Data Story** (LINK)

### Data Analyst CV
- Reconciled Geostat's 2014 and 2024 censuses with 2015–2024 vital statistics for all 11 regional units; automated checks stop the build unless every table matches Geostat's national totals.
- Decomposed regional population change into natural change and migration: showed Georgia's +215,777 gain came entirely from migration (births minus deaths: −4,158) and that 89% of Imereti's decline is natural decrease.
- Built a 2040 scenario model (recent natural change + adjustable migration) with an interactive slider; Python, pandas, SQL Server, D3.

### Frontend Developer CV
- Built a bilingual (English/Georgian) scroll-driven data story with vanilla JS and D3 v7: one sticky chart with 8 animated scenes, a region explorer and a live 2040 scenario slider.
- Mobile-first, light and dark themes, reduced-motion support and a data-table alternative for every chart; ships as one 350 KB static file deployed to GitHub Pages by GitHub Actions.

### Combined Technical CV
- Built "Georgia Grew" end to end: Python + SQL Server pipeline with automated validation feeding a bilingual D3 scrollytelling site on GitHub Pages; found Tbilisi's growth (+222,768) exceeded the whole country's (+215,777).

## LinkedIn post (English)

Georgia's population grew by 215,777 between the 2014 and 2024 censuses.

Tbilisi alone grew by 222,768.

I built a scroll-driven data story to see where the growth went, and why:

• Only 3 of 11 regional units grew: Tbilisi, Adjara and Kvemo Kartli
• From 2015 to 2024, deaths outnumbered births, so the whole national gain came from migration
• Imereti's decline is mostly deaths exceeding births, not people leaving
• If the last decade repeats, almost 4 in 10 people will live in Tbilisi by 2040

Built with Python, SQL Server and D3, in English and Georgian. Every number is checked against Geostat's published totals.

👉 LINK

#DataAnalytics #DataVisualization #D3js #Georgia #Census2024

## LinkedIn post (ქართული)

2014 და 2024 წლების აღწერებს შორის საქართველოს მოსახლეობა 215 777-ით გაიზარდა.

მხოლოდ თბილისი 222 768-ით გაიზარდა.

შევქმენი ინტერაქტიული მონაცემთა ისტორია, რომ გამეგო, სად წავიდა ეს ზრდა და რატომ:

• 11 რეგიონული ერთეულიდან მხოლოდ 3 გაიზარდა: თბილისი, აჭარა და ქვემო ქართლი
• 2015–2024 წლებში გარდაცვლილთა რიცხვმა შობილთა რიცხვს გადააჭარბა, ამიტომ ქვეყნის მთელი ზრდა მიგრაციიდან მოდის
• იმერეთის შემცირება ძირითადად სიკვდილიანობით არის განპირობებული და არა წასვლით
• თუ ბოლო ათწლეული განმეორდება, 2040 წლისთვის თითქმის ყოველი 10-დან 4 ადამიანი თბილისში იცხოვრებს

Python, SQL Server და D3, ქართულად და ინგლისურად. ყველა რიცხვი საქსტატის გამოქვეყნებულ ჯამებთან არის შემოწმებული.

👉 LINK

## Before posting
- [ ] Repo is public and the Pages link opens on a phone
- [ ] Georgian text on the page reviewed by you
- [ ] `docs/preview.gif` added to the post as media (LinkedIn shows GIFs as images; a screen recording from your phone works better)
