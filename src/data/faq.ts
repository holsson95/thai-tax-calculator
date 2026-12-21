export interface FAQItem {
  question: string;
  answer: string;
  /** Slug of the single best "read more" article for this question, where one clearly exists. */
  relatedArticleSlug?: string;
  /** Id of the TAX_SOURCES entry (src/data/sources.ts) backing this answer's central claim, where a confident match exists. */
  sourceId?: string;
}

export interface FAQCategory {
  name: string;
  items: FAQItem[];
}

export const faqData: FAQCategory[] = [
  {
    name: 'Expats Moving to Thailand',
    items: [
      {
        question: 'Do I pay tax on money I bring to Thailand when I move here?',
        answer: 'Whether money you bring into Thailand is taxable depends on whether it is income or capital. Capital — savings you accumulated before becoming a Thai tax resident — is generally not assessable income and is not taxed when brought in. Income — money you earned — that is remitted (transferred, withdrawn, or spent) in Thailand is taxable if you are a Thai tax resident (present in Thailand for 180 or more days in a year). Since January 2024 (Order Por. 161/2566) this covers income earned on or after 1 January 2024, in a year you were a Thai tax resident, even if you bring it in a later year. Income earned before 2024 is not caught (Por. 162/2566). If you are moving to Thailand for the first time, document the source of any large transfers (bank statements, pay slips, investment records) to demonstrate that the funds are pre-residency savings rather than current income.',
        relatedArticleSlug: 'transferring-money-to-thailand-tax-rules',
        sourceId: 'mahanakorn-remittance-rule',
      },
      {
        question: 'Do I need to notify my home country\'s tax authority when I move to Thailand?',
        answer: 'Usually yes. In the UK, you notify HMRC of your departure using form P85 and must meet the conditions of the Statutory Residence Test to establish UK non-residency. In Australia, you notify the ATO and your residency status is assessed based on your intentions and connections. In the US, you remain a US taxpayer regardless of where you live — there is no process to leave US taxation, though the Foreign Earned Income Exclusion and Foreign Tax Credit reduce your US liability. For most other countries, there is a formal process to de-register or establish non-residency, and failure to notify can result in continued home-country tax obligations running alongside your Thai obligations.'
      },
      {
        question: 'Can I keep my money in a foreign bank account to avoid Thai tax?',
        answer: 'Yes — if you are a Thai tax resident, income that remains in a foreign account and is never brought into Thailand is not assessable for Thai tax. Thailand\'s system is based on the remittance principle for foreign income: only income that is remitted (transferred, withdrawn, or used) in Thailand is taxable. A remittance includes wire transfers to a Thai bank account, ATM withdrawals in Thailand from a foreign account, and credit or debit card purchases in Thailand charged to a foreign account. Money sitting in a foreign account that you never access in Thailand is not remitted and is not taxed here.',
        relatedArticleSlug: 'transferring-money-to-thailand-tax-rules',
        sourceId: 'mahanakorn-remittance-rule',
      },
      {
        question: 'What is the difference between Thai tax residency and having a Thai tax ID?',
        answer: 'Tax residency and a Tax Identification Number (TIN) are two different things. Thai tax residency is a legal status — you become a Thai tax resident automatically once you have spent 180 or more days in Thailand in a given calendar year. A TIN is a practical tool: a 13-digit number issued by the Revenue Department that you use when filing tax returns, claiming refunds, or issuing invoices as a freelancer. You need to apply for a TIN in person at a Revenue Department district office (with your passport, visa, and proof of address). You can be a tax resident without yet having a TIN, and you can have a TIN without currently being a tax resident.',
        relatedArticleSlug: 'how-to-get-thai-tax-id-number',
      }
    ]
  },
  {
    name: 'Pensioners & Retirees',
    items: [
      {
        question: 'Do retirees get a special tax exemption in Thailand?',
        answer: 'Yes. If you are aged 65 or over at the end of the tax year, the first 190,000 THB of your assessable income is completely exempt from personal income tax. Combined with the standard personal allowance (60,000 THB) and the 0% first tax bracket (150,000 THB), a retiree aged 65+ can receive up to approximately 400,000 THB before paying any Thai income tax.',
        relatedArticleSlug: 'pensioner-retiree-tax-guide-thailand',
      },
      {
        question: 'Is my foreign pension taxable in Thailand?',
        answer: 'If you are a Thai tax resident (180+ days in Thailand) and you transfer your foreign pension to Thailand, it is assessable income since the 2024 rule change, unless the tax treaty with the paying country makes it taxable only in that country. Which pensions that applies to depends on the treaty and the pension type: US Social Security, Canadian employment pensions and most government service pensions are examples, while Norway\'s treaty leaves every pension taxable in Thailand. Where both countries may tax, the treaty usually lets you credit tax paid abroad. If you leave pension money in an overseas account without remitting it to Thailand, it is not taxable here. A taxable workplace or government pension is Section 40(1) income and gets a 50% expense deduction (max 100,000 THB, shared with any Thai salary).',
        relatedArticleSlug: 'foreign-pension-income-thailand-tax',
        sourceId: 'mahanakorn-remittance-rule',
      },
      {
        question: 'Is UK State Pension taxable in Thailand?',
        answer: 'Yes, for Thai tax residents who bring it into Thailand. The UK-Thailand tax treaty has no general pensions article, so the UK State Pension and UK private pensions are taxed under Thai law when remitted, and any UK tax actually paid can be credited against the Thai tax (Article 23(3)). A UK workplace pension gets the 50% Section 40(1) expense deduction (max 100,000 THB); the Revenue Department has not said whether the State Pension does. The exception is UK government service pensions (for example civil service or armed forces): under Article 19(2) they are taxable only in the UK, unless you are both a Thai national and a Thai resident.',
        relatedArticleSlug: 'foreign-pension-income-thailand-tax',
      },
      {
        question: 'Is US Social Security taxable in Thailand?',
        answer: 'No. Under Article 20(2) of the US-Thailand tax treaty, Social Security benefits paid by the US are taxable only in the US, even when you bring them into Thailand and whatever your nationality. The US may tax them under its own rules. US government service pensions are also taxable only in the US (Article 21(2)) unless you are both a Thai national and a Thai resident, but private US pensions and annuities are taxable in Thailand when remitted. US citizens should still consult a specialist in US expat taxation for the US side.',
        relatedArticleSlug: 'foreign-pension-income-thailand-tax',
        sourceId: 'irs-us-thailand-treaty',
      },
      {
        question: 'Do retirees need to file a Thai tax return?',
        answer: 'Yes, if you are a Thai tax resident (180+ days) and your assessable income exceeds the filing threshold. For pension or salary income, the threshold is 120,000 THB for single individuals or 220,000 THB for married couples. For investment or rental income, it is 60,000 THB (single) or 120,000 THB (married). Note that the 65+ exemption reduces your assessable income by 190,000 THB before the thresholds apply, meaning many retirees with modest income will owe no tax but may still need to file.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      },
      {
        question: 'What is the LTR Wealthy Pensioner visa and how does it affect tax?',
        answer: 'The Long-Term Resident (LTR) Wealthy Pensioner visa is a 10-year visa for retirees aged 50+ with USD 80,000 or more in annual pension/passive income (or USD 40,000+ with USD 250,000 in Thai assets). Unlike the standard Non-OA retirement visa, LTR Wealthy Pensioner holders are exempt from Thai tax on foreign income they bring into Thailand, such as pensions, investment income and rent from abroad. The exemption has conditions: you must keep meeting the LTR qualifications and declare the exempt income on a tax return, and it is suspended for any year you do not (Royal Decree No. 743, Section 5). The application fee is 50,000 THB.',
        relatedArticleSlug: 'ltr-visa-tax-benefits',
        sourceId: 'boi-decree-743',
      },
      {
        question: 'Does holding a Thai retirement visa (Non-OA) reduce my tax?',
        answer: 'No. The Non-Immigrant OA retirement visa provides no tax benefits whatsoever. Your tax obligations are based entirely on how many days you spend in Thailand (the 180-day rule), not on your visa type. If you spend 180+ days in Thailand on a Non-OA visa, you have the same tax obligations as any other Thai tax resident. Only the LTR visa categories provide genuine tax benefits.',
        relatedArticleSlug: 'thailand-retirement-visa-tax-obligations',
      },
      {
        question: 'How is Thai bank interest taxed for retirees?',
        answer: 'Interest on Thai bank accounts is subject to 15% withholding tax deducted automatically by the bank. You can treat this withholding as your final tax on the interest (simpler), or include the interest on your annual return and claim the 15% as a credit — which may result in a partial refund if your effective tax rate is lower. For retirees aged 65+ with modest income, your effective rate on the first taxable income after allowances is 5%, making a refund possible if you include bank interest in your return.',
        relatedArticleSlug: 'investment-income-retirees-thailand',
      },
      {
        question: 'Can I claim my parents as dependants on my Thai tax return?',
        answer: 'Yes. You can claim a 30,000 THB allowance per parent who is aged 60 or over, is a Thai resident, and has their own income of no more than 30,000 THB per year. You can also claim up to 15,000 THB per parent for health insurance premiums you pay on their behalf. These deductions are in addition to your personal allowance and any other deductions you claim.',
        relatedArticleSlug: 'maximizing-tax-deductions-thailand',
        sourceId: 'msna-parents-allowance',
      },
      {
        question: 'Are capital gains from selling shares in Thailand taxable for retirees?',
        answer: 'Capital gains from selling shares listed on the Stock Exchange of Thailand (SET) are exempt from personal income tax for individuals — there is no capital gains tax on Thai listed shares. Capital gains on foreign shares, however, are assessable income if the proceeds are remitted to Thailand.',
        relatedArticleSlug: 'investment-income-retirees-thailand',
      }
    ]
  },
  {
    name: 'Tax Residency',
    items: [
      {
        question: 'How is tax residency determined in Thailand?',
        answer: 'You are considered a Thai tax resident if you spend 180 days or more in Thailand during a calendar year. The days do not need to be consecutive. The law does not say how arrival and departure days are counted, so count them to be cautious. The 180-day residency counter adds up your stays.',
        relatedArticleSlug: 'understanding-thai-tax-residency',
        sourceId: 'rd-section-41',
      },
      {
        question: 'What happens if I stay less than 180 days?',
        answer: 'If you stay less than 180 days in a calendar year, you are a non-resident for tax purposes. Non-residents are only taxed on income earned within Thailand, typically at flat rates or through withholding tax.',
        relatedArticleSlug: 'understanding-thai-tax-residency',
        sourceId: 'rd-section-41',
      },
      {
        question: 'Can I be a tax resident of both Thailand and another country?',
        answer: 'Yes, dual tax residency is possible. In such cases, tax treaties between countries determine which country has primary taxing rights. You may need to claim foreign tax credits to avoid double taxation.',
        relatedArticleSlug: 'double-tax-agreements-thailand',
        sourceId: 'rd-dta-list',
      },
      {
        question: 'Does my visa type affect my tax residency status?',
        answer: 'No. Tax residency is determined solely by the number of days you spend in Thailand, not by your visa type. Whether you hold a retirement visa (Non-OA), Thailand Privilege (Elite) visa, tourist visa, or work permit, you become a tax resident after 180 days in a calendar year. Only the LTR visa provides any tax benefit, and that is through a specific income exemption — not a change to residency rules.',
        relatedArticleSlug: 'understanding-thai-tax-residency',
        sourceId: 'rd-section-41',
      },
      {
        question: 'Do I become a Thai tax resident automatically after 180 days, or do I need to register?',
        answer: 'Tax residency is automatic — it is a factual status determined entirely by the number of days you are physically present in Thailand, with no registration required. Once you have spent 180 days or more in Thailand during a calendar year, you are a Thai tax resident for that year, whether or not any authority has been notified. However, you do need to obtain a Thai Tax Identification Number (TIN) before you can file a return or claim a refund of excess withholding tax. The TIN must be applied for in person at a Revenue Department district office.',
        relatedArticleSlug: 'understanding-thai-tax-residency',
        sourceId: 'rd-section-41',
      },
      {
        question: 'What counts as a "day" in Thailand for the 180-day rule?',
        answer: 'Section 41 of the Revenue Code counts days "staying in Thailand" but does not say how a part day, such as your arrival or departure day, is counted, and we have not found Revenue Department guidance on it. The cautious approach is to count every calendar day on which you were in Thailand at any time. For example, arriving on 15 January and leaving on 15 July 2026 is 182 days counted that way, or 180 counting whole days only. Our 180-day residency counter shows both counts and tells you when the answer depends on which one applies.',
        relatedArticleSlug: 'understanding-thai-tax-residency',
        sourceId: 'rd-section-41',
      }
    ]
  },
  {
    name: 'Deductions & Allowances',
    items: [
      {
        question: 'What is the personal allowance in Thailand?',
        answer: 'Every taxpayer receives a personal allowance of 60,000 THB. This amount is deducted from your assessable income before calculating tax. If your spouse has no income, you can also claim an additional 60,000 THB spouse allowance.',
        relatedArticleSlug: 'maximizing-tax-deductions-thailand',
        sourceId: 'rd-pnd90-guide-2024',
      },
      {
        question: 'Can I deduct insurance premiums?',
        answer: 'Yes. Life insurance premiums are deductible up to 100,000 THB annually. Health insurance premiums are deductible up to 25,000 THB, and life and health insurance together cannot exceed 100,000 THB. Parent health insurance premiums have a separate limit of 15,000 THB.',
        relatedArticleSlug: 'maximizing-tax-deductions-thailand',
        sourceId: 'sherrings-deductions',
      },
      {
        question: 'What are SSF and RMF funds?',
        answer: 'SSF (Super Savings Fund) and RMF (Retirement Mutual Fund) are tax-advantaged investment funds. SSF contributions are deductible up to 30% of income (max 200,000 THB). RMF contributions are deductible up to 30% of income (max 500,000 THB). SSF, RMF, provident fund and Government Pension Fund contributions together cannot exceed 500,000 THB.',
        relatedArticleSlug: 'maximizing-tax-deductions-thailand',
        sourceId: 'sherrings-deductions',
      },
      {
        question: 'How much can I deduct for children?',
        answer: 'You can deduct 30,000 THB per child, plus another 30,000 THB for the 2nd and later legitimate child (by birth order) born in 2018 or later. There is no limit on the number of your own (legitimate) children you can claim. Adopted children count too, but only while you claim 3 children or fewer in total, and they don\'t get the extra 30,000 THB.',
        relatedArticleSlug: 'maximizing-tax-deductions-thailand',
        sourceId: 'rd-pnd94-guide-2023',
      }
    ]
  },
  {
    name: 'Filing & Deadlines',
    items: [
      {
        question: 'When is the tax filing deadline in Thailand?',
        answer: 'The annual tax return (PND 90/91) must be filed by March 31 of the following year. For example, income earned in 2024 must be filed by March 31, 2025. Online filing may extend this deadline by 8 days.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
        sourceId: 'nishimura-efiling-extension',
      },
      {
        question: 'Do I need to file if my employer withholds tax?',
        answer: 'Yes, you should still file an annual return even if your employer withholds tax. Filing allows you to claim additional deductions and potentially receive a refund. It also ensures compliance with Thai tax law.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      },
      {
        question: 'How do I file my tax return?',
        answer: 'You can file online through the RD Smart Tax app or the Revenue Department website (rd.go.th), or in person at your local Revenue Department office. Online filing is recommended for faster processing.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      },
      {
        question: 'What documents do I need to file?',
        answer: 'You need your withholding tax certificates (Form 50 Tawi) from employers and banks, personal identification (Thai ID or passport), Tax ID number, and supporting documents for any deductions you claim (receipts, certificates).',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      },
      {
        question: 'What is the difference between PND 90 and PND 91?',
        answer: 'PND 91 is for individuals whose only income is employment income — salary, wages, or pension from a single employer. PND 90 is for everyone else: if you have freelance income, business income, rental income, investment income, foreign income, or income from multiple sources, you use PND 90. In practice, most expats who have any income beyond a single Thai salary should use PND 90. If you are unsure which applies to you, PND 90 is the safe choice as it covers all income types.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
        sourceId: 'rd-pnd90-guide',
      },
      {
        question: 'Can I file my Thai tax return in English?',
        answer: 'The official PND 90 and PND 91 forms are in Thai only. The Revenue Department\'s website (rd.go.th) has some English-language guidance, and the RD Smart Tax mobile app provides a guided filing experience with limited English support. In practice, most expats either use a Thai accountant or tax agent to prepare and file in Thai, or use the RD Smart Tax app which walks through fields step by step.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      },
      {
        question: 'Do I need to file a Thai tax return even if I have no tax to pay?',
        answer: 'If you are a Thai tax resident and your assessable income exceeds the filing threshold — 120,000 THB per year for single individuals with employment or pension income, or 60,000 THB for rental or investment income — you are technically required to file even if deductions and allowances reduce your final tax to zero. In practice, enforcement of filing-without-paying is limited, but it is legally required and best practice to file. If you have excess withholding tax deducted by your employer, you must file to claim a refund.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      }
    ]
  },
  {
    name: 'Income & Withholding',
    items: [
      {
        question: 'How is monthly withholding tax calculated?',
        answer: 'Employers estimate your annual income and calculate the annual tax liability. This amount is divided by 12 and withheld monthly. The calculation considers your allowances and deductions you have declared to your employer.',
        relatedArticleSlug: 'how-to-use-the-thai-tax-calculator',
        sourceId: 'rd-wht-table',
      },
      {
        question: 'Is foreign income taxable in Thailand?',
        answer: 'For Thai tax residents, foreign income brought into Thailand is taxable. Since 2024 (Order Por. 161/2566), this covers foreign income earned on or after 1 January 2024 in a year you were resident, whenever you bring it in; income earned before 2024 keeps the old rule (Por. 162/2566). Tax treaties may provide exemptions or credits.',
        relatedArticleSlug: 'foreign-income-thailand-tax',
        sourceId: 'mahanakorn-remittance-rule',
      },
      {
        question: 'What income is exempt from tax?',
        answer: 'The first 150,000 THB of taxable income is exempt. Other exemptions include certain government payments, inheritance (subject to separate rules), and specific investment returns like those from certain government bonds.',
        relatedArticleSlug: 'thai-tax-brackets-explained',
        sourceId: 'sherrings-rates',
      },
      {
        question: 'How are dividends from Thai companies taxed?',
        answer: 'Dividends from Thai companies are subject to 10% withholding tax deducted at source by the paying company. You can either treat this withholding as your final tax obligation (simpler), or include dividends in your annual return and claim the 10% withholding as a tax credit — which may result in a refund if your overall effective tax rate is lower.',
        sourceId: 'sherrings-dividend',
      },
      {
        question: 'Is rental income from property in Thailand taxable?',
        answer: 'Yes. Rental income from Thai property is assessable income and must be declared on your annual return. You can deduct 30% of gross rental income as a flat-rate expense (no documentation needed), or claim actual rental-related expenses if they are higher and you can document them. Net rental income is then subject to progressive income tax rates.',
        relatedArticleSlug: 'rental-income-tax-thailand',
      },
      {
        question: 'How is rental income taxed in Thailand?',
        answer: 'Rental income from Thai property is assessable income under Section 40(5) of the Revenue Code. You can deduct 30% of gross rental income as a standard flat-rate expense (no receipts needed), making 70% of your rent your net assessable income. This net income is added to your total income for the year and taxed at progressive rates after your personal allowances. If a company pays you rent, they are required to withhold 5% at source — collect a withholding tax certificate and claim this as a credit on your annual PND 90 return. Individual tenants have no withholding obligation.',
        relatedArticleSlug: 'rental-income-tax-thailand',
      },
      {
        question: 'Does Thailand have a capital gains tax?',
        answer: 'Thailand does not have a separate capital gains tax in the traditional sense. Capital gains from selling shares listed on the Stock Exchange of Thailand (SET) are exempt from personal income tax for individual investors. For other assets — such as overseas shares, foreign property, or Thai real estate — the treatment is more complex. Proceeds from selling foreign assets that are remitted to Thailand are treated as assessable income subject to progressive rates. When you sell Thai property, Specific Business Tax (3.3% of sale price) applies if the property was held for fewer than 5 years, plus transfer fees — but there is no separate capital gains income tax on top of this.',
        relatedArticleSlug: 'investment-income-retirees-thailand',
      }
    ]
  },
  {
    name: 'Refunds & Payments',
    items: [
      {
        question: 'How do I get a tax refund?',
        answer: 'If you have overpaid tax (common if you have additional deductions not considered in withholding), you will receive a refund after filing your annual return. Refunds are typically processed within 3 months and deposited to your bank account.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      },
      {
        question: 'What if I owe additional tax?',
        answer: 'If your total tax liability exceeds the amount withheld, you must pay the difference when filing. Payment can be made at the Revenue Department office, through designated banks, or online through the RD Smart Tax app.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      },
      {
        question: 'Are there penalties for late filing or payment?',
        answer: 'Yes. Late filing incurs a penalty of up to 2,000 THB. Late payment incurs a surcharge of 1.5% per month on the outstanding amount. Interest also accrues on unpaid tax.',
        relatedArticleSlug: 'expat-guide-filing-thai-taxes',
      }
    ]
  },
  {
    name: 'Working in Thailand as a Foreigner',
    items: [
      {
        question: 'Do I need a work permit to have a Thai tax obligation?',
        answer: 'No — tax obligations and work permit requirements are entirely separate. Your tax obligation is determined by your income and your residency status (days in Thailand), not whether you hold a work permit. If a Thai employer withholds income tax from your salary, you already have a tax obligation regardless of your work permit status. Legally working in Thailand as a foreign national requires a work permit issued by the Department of Employment, and working without one is a legal violation — but it does not remove your tax obligation or create one where none existed.',
        relatedArticleSlug: 'thailand-tax-guide-for-expats',
      },
      {
        question: 'My employer is a foreign company with no presence in Thailand. Do I owe Thai tax?',
        answer: 'If you work remotely in Thailand for a foreign employer that has no Thai entity and does not withhold Thai tax, and you spend 180 or more days in Thailand in a year, you are a Thai tax resident. Income that you remit (transfer or spend) in Thailand is taxable since the 2024 rule change. Even though your employer never interacts with the Thai Revenue Department, you personally are responsible for declaring and paying Thai tax on your remitted income by filing a PND 90 return by 31 March.',
        relatedArticleSlug: 'digital-nomad-taxes-thailand',
        sourceId: 'mahanakorn-remittance-rule',
      }
    ]
  }
];

export function searchFAQ(query: string): FAQItem[] {
  const lowerQuery = query.toLowerCase();
  const results: FAQItem[] = [];

  faqData.forEach(category => {
    category.items.forEach(item => {
      if (
        item.question.toLowerCase().includes(lowerQuery) ||
        item.answer.toLowerCase().includes(lowerQuery)
      ) {
        results.push(item);
      }
    });
  });

  return results;
}
