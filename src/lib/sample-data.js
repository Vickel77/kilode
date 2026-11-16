// ============================================================================
// SAMPLE DATA
// ----------------------------------------------------------------------------
// These 37 fictional stories let the site run and look complete BEFORE you
// connect Contentful. Every person, club and event here is invented, so the
// site never misattributes a claim to a real person or church.
//
// Once you add your Contentful keys to the .env file, the site pulls live
// stories from Contentful instead of this file. You do not need to edit this
// file to go live; it simply steps aside. See src/lib/content.js.
//
// Each story has an "answer" (what happened, why it matters, what it means
// for you). In Contentful these are three optional short-text fields.
// ============================================================================

export const SAMPLE_STORIES = [
  {
    "id": "rail",
    "section": "news",
    "cat": "Lagos",
    "p": "p1",
    "hed": "Lagos rail extension opens two months ahead of schedule",
    "dek": "The blue line reaches further west, with fares held at the introductory rate until December.",
    "date": "25 July 2026",
    "read": "4 min",
    "lead": true,
    "answer": {
      "what": "The western extension of the Lagos blue line opened eight weeks ahead of schedule.",
      "why": "Commuters at the new end save hours, and the introductory fare is promised only until December.",
      "you": "If you travel that route, try it now at the low fare and expect a fare review after December."
    },
    "body": [
      {
        "type": "p",
        "text": "The western extension of the Lagos blue line opened to passengers on Friday, eight weeks earlier than the date printed on the contractor's own boards. For a city where infrastructure usually arrives late, the surprise was the timing."
      },
      {
        "type": "p",
        "text": "Officials say the introductory fare will hold until December, after which a review is expected. Commuters at the new terminus were less interested in the review than in the ride."
      },
      {
        "type": "quote",
        "text": "Two hours by road became twenty minutes. That is the whole story."
      },
      {
        "type": "h2",
        "text": "What comes next"
      },
      {
        "type": "p",
        "text": "Two further stations remain unfinished along the corridor, and the question of feeder buses to the new stops has not been answered. For now, the trains are running, and running full."
      }
    ]
  },
  {
    "id": "flood",
    "section": "news",
    "cat": "Environment",
    "p": "p4",
    "hed": "Flooding returns to the same eleven communities, three years on",
    "dek": "The drainage contracts were awarded in 2023. We tracked what was actually built.",
    "date": "24 July 2026",
    "read": "8 min",
    "lead": false,
    "answer": {
      "what": "Eleven communities flooded again, three years after drainage contracts were reported complete.",
      "why": "We visited seven: in four the channels exist only on paper, and in three the work stopped.",
      "you": "Ask your local government to name the drainage contract for your area and show what was built."
    },
    "body": [
      {
        "type": "p",
        "text": "When the rains came this week, they came to the same eleven communities that flooded in 2023, and 2022 before that. The drainage contracts meant to fix it were signed, funded, and reported complete."
      },
      {
        "type": "p",
        "text": "We visited seven of the eleven. In four, the promised channels exist on paper and nowhere else. In three, work began and stopped."
      },
      {
        "type": "quote",
        "text": "We were told the water would not come back. It came back to the same doorstep."
      },
      {
        "type": "h2",
        "text": "Where the money went"
      },
      {
        "type": "p",
        "text": "Following the contracts is slow work, and the paperwork is designed to be slow to follow. What is clear is that the water does not consult the paperwork."
      }
    ]
  },
  {
    "id": "fibre",
    "section": "news",
    "cat": "Technology",
    "p": "p5",
    "hed": "The small towns getting fibre internet before the big cities",
    "dek": "A rollout map that looks nothing like anyone expected, and the quiet reason behind it.",
    "date": "23 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "New fibre routes are reaching small towns before some districts of the big cities.",
      "why": "The reason is easements: small towns had land the cable could cross without a fight.",
      "you": "Check the rollout map for your area; a smaller town nearby may be connected first."
    },
    "body": [
      {
        "type": "p",
        "text": "The new fibre map has a shape that surprised even the people who drew it. Several small towns are being connected before districts of the major cities that have waited years."
      },
      {
        "type": "p",
        "text": "The reason is not favouritism. It is easements: the small towns had land the network could cross without a fight, and the cities did not."
      },
      {
        "type": "quote",
        "text": "The cable follows the path of least resistance, and resistance lives in the cities."
      },
      {
        "type": "p",
        "text": "The result is a country being wired in an order nobody planned, by the logic of who said yes fastest."
      }
    ]
  },
  {
    "id": "clinics",
    "section": "news",
    "cat": "Health",
    "p": "p4",
    "hed": "Fifty-one primary clinics reopen. Whether they are staffed is the next question.",
    "dek": "Doors are open and shelves are stocked, but a clinic without a nurse on the night shift is a building, not a service.",
    "date": "24 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "Fifty-one primary clinics reopened across three states after months shut.",
      "why": "A clinic needs staff, power and supplies together, and six of the eleven we phoned had one worker on duty.",
      "you": "Before you travel to a clinic, phone ahead to confirm that staff are on duty."
    },
    "body": [
      {
        "type": "p",
        "text": "Fifty-one primary health clinics reopened across three states this week after months shut. Ribbons were cut, shelves were stocked, and officials posted photographs of clean waiting rooms."
      },
      {
        "type": "p",
        "text": "The harder test begins after the cameras leave. A clinic runs on people: a nurse on the night shift, a health worker who knows the village, a pharmacist who restocks before the shelves empty. Of the eleven clinics we phoned on the second day, six had one worker on duty, and two had none at the time of the call."
      },
      {
        "type": "h2",
        "text": "What a working clinic needs"
      },
      {
        "type": "p",
        "text": "Health workers told us the list is short and rarely met all at once: steady power for the vaccine fridge, a referral road that stays open in the rains, and a salary that arrives on time. Remove any one and the others stop mattering."
      },
      {
        "type": "quote",
        "text": "A building with a sign is not a clinic. A clinic is the person who is there at two in the morning."
      },
      {
        "type": "p",
        "text": "Residents are cautiously glad. Many have walked or paid for transport to a distant hospital for years, and say an open door is a start. They also say they will believe it when the night shift is real."
      }
    ]
  },
  {
    "id": "solar",
    "section": "news",
    "cat": "Technology",
    "p": "p2",
    "hed": "One Surulere street built its own solar grid. Here is what it costs.",
    "dek": "Fourteen households shared the bill and now sleep through the night without a generator.",
    "date": "23 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "Fourteen households on one Surulere street built and now share a solar array and battery.",
      "why": "They cut weekly fuel spending and ended generator noise by paying in instalments and sharing upkeep.",
      "you": "Pooling with trusted neighbours, an honest installer and a repair fund can make solar affordable."
    },
    "body": [
      {
        "type": "p",
        "text": "On one Surulere street the generator noise has stopped. Fourteen households pooled money for a shared solar array and battery bank, and have run on it since the start of the dry season."
      },
      {
        "type": "p",
        "text": "The numbers are modest and specific. Each household paid in instalments over eight months, and now spends a fraction of what it used to spend on petrol each week. The group hired a technician for routine checks and put a small monthly sum into a repair fund."
      },
      {
        "type": "h2",
        "text": "What nearly went wrong"
      },
      {
        "type": "p",
        "text": "The first quote was too good to be true, and so was the first installer. Two neighbours insisted on seeing finished jobs before paying a kobo, and the group switched suppliers. The delay cost six weeks and saved the project."
      },
      {
        "type": "quote",
        "text": "We did not buy panels. We bought a way to stop shouting over a generator."
      },
      {
        "type": "p",
        "text": "Not every street can copy this. It needs trust between neighbours, an honest installer, and a roof or open ground to hold the array. The organisers say the hardest part was not the money but agreeing on who holds the key to the battery room."
      }
    ]
  },
  {
    "id": "tax-bill",
    "section": "politics",
    "cat": "Policy",
    "p": "p2",
    "hed": "The tax bill everyone is arguing about, and what it changes for you",
    "dek": "Lawmakers return Thursday for a third reading. Strip away the noise and the bill turns on three numbers.",
    "date": "25 July 2026",
    "read": "7 min",
    "lead": true,
    "answer": {
      "what": "Lawmakers return Thursday for a third reading of a 214-page tax bill that turns on three numbers.",
      "why": "Those numbers set who pays nothing, which small businesses are exempt, and the new rate on rental income.",
      "you": "Find where your income, your turnover or your rental income sits against each of the three."
    },
    "body": [
      {
        "type": "p",
        "text": "The tax bill has been called a lifeline, a burden, a rescue and a raid, all this month, all by people who have read it. That is possible because the bill runs to 214 pages and the argument has been about three of them."
      },
      {
        "type": "p",
        "text": "Those three pages hold the numbers that matter: the income floor below which you pay nothing, the turnover ceiling that exempts a small business, and the new rate on rental income. Everything else is machinery."
      },
      {
        "type": "h2",
        "text": "What it means for your salary"
      },
      {
        "type": "p",
        "text": "Earn under the new floor and you leave the personal income tax net entirely. In a country where a large share of formal work sits just below that line, that is not a small change. It is the provision the bill's supporters mention first, and the one critics say the treasury cannot afford."
      },
      {
        "type": "quote",
        "text": "The bill does not raise or lower taxes so much as move who pays them."
      },
      {
        "type": "p",
        "text": "Above the floor the change is gentler. A mid-level earner sees a modest reduction. The highest earners see the reverse, which is where most of the shouting has come from."
      },
      {
        "type": "h2",
        "text": "What it means for a small business"
      },
      {
        "type": "p",
        "text": "The turnover exemption is the second headline. Below the ceiling, a company pays no company income tax at all. In principle it lifts a real burden off the smallest traders. In practice the question is measurement, and for the informal economy that measurement barely exists."
      },
      {
        "type": "h2",
        "text": "What happens Thursday"
      },
      {
        "type": "p",
        "text": "The third reading is the last real stage before the bill reaches the President. Amendments remain possible, and the rental clause is the one most likely to move before the vote."
      }
    ]
  },
  {
    "id": "wage",
    "section": "politics",
    "cat": "Labour",
    "p": "p1",
    "hed": "Three states sign the new minimum wage schedule. Twenty-six have not.",
    "dek": "The holdouts give the same three reasons, and workers have heard all three before.",
    "date": "24 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "Three states have signed the new minimum wage schedule. Twenty-six have not.",
      "why": "A wage agreed on paper feeds no one until it reaches a pay packet, and the holdouts cite revenue, timing and consultation.",
      "you": "If you work in a holdout state, ask your employer or union when the new rate will apply."
    },
    "body": [
      {
        "type": "p",
        "text": "Three states put their names to the new minimum wage schedule this week. The other twenty-six are still weighing it, and the reasons they give have a familiar shape."
      },
      {
        "type": "p",
        "text": "Revenue, they say. Timing, they say. Consultation, they say. Union representatives counter that each of the three has been offered in every wage cycle for a decade."
      },
      {
        "type": "quote",
        "text": "A wage agreed on paper feeds no one until it reaches a pocket."
      },
      {
        "type": "p",
        "text": "For workers in the twenty-six, the schedule is real only when the first payslip reflects it. Until then it is an announcement."
      }
    ]
  },
  {
    "id": "budget",
    "section": "politics",
    "cat": "Governance",
    "p": "p3",
    "hed": "A state budget doubled its ‘miscellaneous’ line. We read the small print.",
    "dek": "The headline figure barely moved. The line nobody reads moved the most.",
    "date": "24 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "A state budget nearly doubled its ‘miscellaneous’ line while the headline total barely moved.",
      "why": "Vague lines can hide spending that no one can trace or challenge.",
      "you": "Ask three questions of any budget line: what it funds, who can spend it, and how it is reported."
    },
    "body": [
      {
        "type": "p",
        "text": "The state’s new budget was presented as steady and sensible, and the headline total did move only a little. It was in the small print that the story sat: a line labelled miscellaneous had roughly doubled."
      },
      {
        "type": "p",
        "text": "A miscellaneous line is not itself a scandal. Every budget needs room for the unexpected. The question is how much room, and who decides what counts as unexpected once the money is there."
      },
      {
        "type": "h2",
        "text": "Three questions to ask of any budget line"
      },
      {
        "type": "p",
        "text": "Budget analysts suggest a simple test. What does the line fund, in words a resident would recognise? Who may spend from it, and with whose sign-off? And will the spending be reported line by line, or only as a total at year end?"
      },
      {
        "type": "quote",
        "text": "A budget is a list of promises with a price. A vague line is a promise with no name on it."
      },
      {
        "type": "p",
        "text": "The state’s finance office says the increase covers flood response and contract variations, and promised a breakdown. Civil society groups say they will wait for the breakdown before judging, and will publish what they find."
      }
    ]
  },
  {
    "id": "lg-polls",
    "section": "politics",
    "cat": "Elections",
    "p": "p6",
    "hed": "Local council elections: the turnout figure nobody is promoting.",
    "dek": "Counting is not the hard part. Getting people to the queue is.",
    "date": "23 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "Local council elections ended smoothly, but in several wards fewer than one in four registered voters took part.",
      "why": "Councils control the roads and drains closest to home, and low turnout lets very few people decide.",
      "you": "Check your ward’s election date and your registration; the council fixes the drain outside your gate."
    },
    "body": [
      {
        "type": "p",
        "text": "Local council elections are decided closest to home and noticed least. This week’s results were announced quickly and without incident. What officials spent less time on was the turnout figure."
      },
      {
        "type": "p",
        "text": "In several wards fewer than one registered voter in four took part. In a few, the winner collected fewer votes than a typical church car park holds cars."
      },
      {
        "type": "h2",
        "text": "Why people stayed home"
      },
      {
        "type": "p",
        "text": "Residents gave three reasons again and again. They did not know the date. They did not think the council controlled anything they cared about. Or they had decided the outcome long before the vote."
      },
      {
        "type": "quote",
        "text": "People will queue for a ration and skip a ballot. Ask yourself what that tells you about what they think each one delivers."
      },
      {
        "type": "p",
        "text": "Election observers noted that where candidates held plain, practical meetings, with a hall, a microphone and a promise to repair one named road, turnout was visibly higher. The council is the level of government that fixes the drain outside your gate, which may be the best argument for turning up."
      }
    ]
  },
  {
    "id": "committee",
    "section": "politics",
    "cat": "Governance",
    "p": "p1",
    "hed": "How a committee hearing actually works, and why most are empty by noon.",
    "dek": "The real business of lawmaking happens in rooms most citizens never see.",
    "date": "22 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "Most lawmaking is shaped in committee rooms, and many of those rooms are empty by noon.",
      "why": "What is decided in a thin room reaches the full chamber looking finished.",
      "you": "Read the committee schedule and send two clear paragraphs to the clerk before a hearing."
    },
    "body": [
      {
        "type": "p",
        "text": "When people picture lawmaking they picture the chamber: speeches, benches, a gavel. Most of the shaping of a law happens earlier, in committee rooms with a handful of members and a stack of paper."
      },
      {
        "type": "p",
        "text": "A committee hearing has a plain routine. A sponsor explains the proposal, witnesses speak in turn, members ask questions, and the clerk records it. Anyone can usually submit written comments, and few do."
      },
      {
        "type": "h2",
        "text": "Why the rooms empty out"
      },
      {
        "type": "p",
        "text": "Members sit on several committees whose hearings overlap. By noon the room is often down to the chair, the clerk and whoever is presenting. What gets decided in a thin room is sent to the full chamber looking finished."
      },
      {
        "type": "quote",
        "text": "The chamber is where a law is announced. The committee is where it is written."
      },
      {
        "type": "p",
        "text": "If you care about a bill, the cheapest and most effective step is to read its committee schedule, find the clerk’s contact and send two clear paragraphs before the hearing. Clerks say a short, specific submission is read. A long angry one is filed."
      }
    ]
  },
  {
    "id": "naira",
    "section": "business",
    "cat": "Currency",
    "p": "p5",
    "hed": "Naira closes at its strongest mark in eleven weeks",
    "dek": "Traders point to three causes. We put each against the data to see which one actually holds.",
    "date": "25 July 2026",
    "read": "5 min",
    "lead": true,
    "answer": {
      "what": "The naira closed at its strongest level in eleven weeks.",
      "why": "Three explanations are circulating, and an unexplained rally can reverse as quickly as it came.",
      "you": "If you buy imports or send money abroad, do not assume today’s rate will hold."
    },
    "body": [
      {
        "type": "p",
        "text": "The naira firmed again on Friday, closing at its strongest level since May. In the trading rooms three explanations are circulating, and they cannot all be right."
      },
      {
        "type": "h2",
        "text": "The three theories"
      },
      {
        "type": "p",
        "text": "The first credits a rise in remittances. The second points to a temporary squeeze on dollar demand. The third, quieter one, suggests the central bank simply intervened and would rather not say so."
      },
      {
        "type": "quote",
        "text": "A rally nobody can explain is a rally nobody should trust."
      },
      {
        "type": "p",
        "text": "The honest answer is that all three may be contributing, and the balance between them is what determines whether the gain lasts past next week."
      }
    ]
  },
  {
    "id": "pos-agents",
    "section": "business",
    "cat": "Small business",
    "p": "p2",
    "hed": "POS agents are the bank in many towns. What happens if their fees rise?",
    "dek": "A table, a terminal and a queue: the quiet network that moves money where branches never reached.",
    "date": "24 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "POS agents have become the working bank for many towns with no branch nearby.",
      "why": "Their thin margins mean even small fee changes shift how people withdraw and transfer money.",
      "you": "Ask an agent about fees before you transact, and keep a receipt for any failed transaction."
    },
    "body": [
      {
        "type": "p",
        "text": "In many towns the nearest bank branch is a long ride away, and the nearest cash is a table under an umbrella. POS agents, small traders with a card terminal, have become the working bank for millions of people."
      },
      {
        "type": "p",
        "text": "Agents earn a thin margin on each withdrawal or transfer. They also carry the risk: failed transactions, cash shortages, and the occasional fraudster. Many told us they hold less cash than customers assume."
      },
      {
        "type": "h2",
        "text": "What a fee change does"
      },
      {
        "type": "p",
        "text": "When fees rise even slightly, agents feel it first in the queue. Customers withdraw less often and in larger sums, or return to carrying cash. Agents say the margin they keep depends on volume, not on the headline charge."
      },
      {
        "type": "quote",
        "text": "We are not a service the bank offers. We are the service that exists where the bank does not."
      },
      {
        "type": "p",
        "text": "Regulators say agent networks are central to bringing more people into formal finance. Agents say they want clear rules, steady terminals and a way to resolve failed transactions in hours, not weeks."
      }
    ]
  },
  {
    "id": "cocoa",
    "section": "business",
    "cat": "Markets",
    "p": "p5",
    "hed": "Cocoa prices climb, and the farmers still on last year’s contracts.",
    "dek": "A strong season is not a strong income if the price was fixed before the rains.",
    "date": "23 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "Cocoa prices have risen this season, but many farmers sold forward at last year’s price.",
      "why": "Fixed contracts protect against a crash but give away the gains of a boom.",
      "you": "If you sell a crop or a service, stagger your contracts and consider joining a cooperative."
    },
    "body": [
      {
        "type": "p",
        "text": "Cocoa prices have climbed over the season, and the headlines have been cheerful. On the farms the picture is more mixed. Many growers sold their harvest forward, at a price fixed months ago, and will not see the rise."
      },
      {
        "type": "p",
        "text": "A forward contract exists to protect a farmer from a collapse. It also locks in the benefit of a boom for someone else. Growers who signed early told us they would sign again, but with shorter terms."
      },
      {
        "type": "h2",
        "text": "Who captures the gain"
      },
      {
        "type": "p",
        "text": "Traders and processors with flexible contracts gain the most from a rising market. Farmers with fixed contracts gain the least. Cooperatives that bargain together tend to sit in the middle, with better terms and some price protection."
      },
      {
        "type": "quote",
        "text": "A good price is not a good income. A good income is a good price you were still free to take."
      },
      {
        "type": "p",
        "text": "Farmer groups say the practical lessons are plain: stagger contracts across the season, join a cooperative, and keep records of every sale. The same lesson, they add, applies to anyone paid in a currency that is moving."
      }
    ]
  },
  {
    "id": "pension",
    "section": "business",
    "cat": "Personal finance",
    "p": "p4",
    "hed": "Your pension, in plain words: three checks to make this month.",
    "dek": "Most people have one. Fewer have looked at it in the last year.",
    "date": "22 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "Most employees have a pension account, but few have checked it in the last year.",
      "why": "A short annual check catches missed contributions, wrong details and high fees early.",
      "you": "This month, match your statement to your payslip, confirm your details and ask what fees you pay."
    },
    "body": [
      {
        "type": "p",
        "text": "Most employees have a pension account. Fewer have opened the statement in the last twelve months. A small amount of attention each year catches most of the common problems."
      },
      {
        "type": "p",
        "text": "The first check is simple: is your employer actually paying in? Compare the contributions on your statement with the deductions on your payslip. The two should match, month by month."
      },
      {
        "type": "h2",
        "text": "The other two checks"
      },
      {
        "type": "p",
        "text": "The second check is that the account carries your correct name, number and next of kin. A typo here causes trouble years later. The third is to look at where the money is invested and what fees you pay. Ask your administrator to explain both in plain words."
      },
      {
        "type": "quote",
        "text": "A pension is a promise to a future you who cannot argue with today’s you."
      },
      {
        "type": "p",
        "text": "None of this takes longer than an afternoon. Keep a copy of each statement, write down the date of your last check, and set a reminder to repeat it. Administrators say the people who check once a year are the people who rarely have a crisis."
      }
    ]
  },
  {
    "id": "rent",
    "section": "business",
    "cat": "Property",
    "p": "p1",
    "hed": "The year-in-advance rent rule, and why it keeps surviving.",
    "dek": "Landlords call it security. Tenants call it a wall. The numbers tell a more complicated story.",
    "date": "21 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "The year-in-advance rent rule persists across big cities despite wide dislike.",
      "why": "It shuts out reliable renters who cannot save a year’s rent and pushes many into debt.",
      "you": "If you rent, ask for quarterly or six-month terms; some landlords now offer them for a small premium."
    },
    "body": [
      {
        "type": "p",
        "text": "Ask a tenant in a big city how they found their home and many will begin with the same sentence: a year’s rent, paid up front. The practice is common, widely disliked, and stubbornly durable."
      },
      {
        "type": "p",
        "text": "Landlords give practical reasons. Rent is hard to collect once a tenant is in place, courts are slow, and a large deposit is a form of insurance. Tenants answer that few people can save a year of rent, so the rule shuts out renters who would pay reliably month by month."
      },
      {
        "type": "h2",
        "text": "Who it really keeps out"
      },
      {
        "type": "p",
        "text": "Young workers, new arrivals and anyone paid monthly feel the rule most. Several told us they borrow to pay the lump sum, then spend the year paying back the loan. The cost of the rule, they said, is often hidden in the debt."
      },
      {
        "type": "quote",
        "text": "The rule does not test whether you can pay rent. It tests whether you saved a year of it."
      },
      {
        "type": "p",
        "text": "A few landlords and agents have started offering six-month or quarterly terms, usually at a small premium. Early results suggest the defaults are lower than feared. Whether that persuades the wider market is the question to watch."
      }
    ]
  },
  {
    "id": "remittance",
    "section": "world",
    "cat": "Diaspora",
    "p": "p5",
    "hed": "Money sent home by the diaspora hits a record quarter",
    "dek": "Transfers from abroad now outweigh foreign investment. We followed the money from three cities.",
    "date": "25 July 2026",
    "read": "6 min",
    "lead": true,
    "answer": {
      "what": "Money sent home by Nigerians abroad hit a record quarter and outweighed foreign investment.",
      "why": "Remittances have quietly become the country’s most reliable foreign earner.",
      "you": "If you send or receive money across borders, compare agents and apps on rate and fees, not only speed."
    },
    "body": [
      {
        "type": "p",
        "text": "The money Nigerians abroad send home reached a record in the last quarter, and for the first time in years it comfortably outweighed what foreign companies invested over the same months. The remittance quietly became the country's most reliable foreign earner."
      },
      {
        "type": "h2",
        "text": "Three cities, one habit"
      },
      {
        "type": "p",
        "text": "In London, in Houston, in Toronto, the pattern repeats. A share of every pay cheque goes home, not through banks but through a web of apps and agents that has grown faster than regulation can follow."
      },
      {
        "type": "quote",
        "text": "The economy runs on love and obligation, wired one transfer at a time."
      },
      {
        "type": "p",
        "text": "What makes the flow strong is also what makes it fragile: it depends on individuals, not institutions. When the diaspora hurts, the transfers thin, and the effect lands at home within weeks."
      }
    ]
  },
  {
    "id": "visa",
    "section": "world",
    "cat": "Migration",
    "p": "p4",
    "hed": "The visa rule change that quietly reshaped who can leave",
    "dek": "A single administrative shift abroad is redrawing the map of Nigerian migration. Here is how.",
    "date": "25 July 2026",
    "read": "7 min",
    "lead": false,
    "answer": {
      "what": "A quiet change in how one country processes skilled-worker visas has redirected where thousands plan to go.",
      "why": "No law was passed; an administrative detail abroad reshaped Nigerian migration within months.",
      "you": "If you plan to work or study abroad, check the current processing rules, not last year’s advice."
    },
    "body": [
      {
        "type": "p",
        "text": "No law was passed and no speech was given. A quiet change to how one country processes skilled-worker visas has, within months, redirected where thousands of Nigerians plan to go."
      },
      {
        "type": "p",
        "text": "The applicants noticed before the analysts did. Forums filled with the news, agents rewrote their advice, and the flow began to bend toward the doors that stayed open."
      },
      {
        "type": "quote",
        "text": "Policy abroad writes itself onto kitchen tables here."
      },
      {
        "type": "p",
        "text": "The lesson, migration researchers say, is that the decisions shaping Nigerian movement are increasingly made in offices Nigeria has no seat in."
      }
    ]
  },
  {
    "id": "oil",
    "section": "world",
    "cat": "Markets",
    "p": "p2",
    "hed": "A distant supply shock, and why your fuel queue felt it first",
    "dek": "An event thousands of miles away reached the pump in days. We trace the line between them.",
    "date": "24 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "A supply disruption on the other side of the world moved the oil price within hours and reached fuel queues in days.",
      "why": "A country that produces crude but imports refined fuel is hit twice by price shocks.",
      "you": "Expect pump prices to react to global shocks within days, and plan fuel purchases accordingly."
    },
    "body": [
      {
        "type": "p",
        "text": "A supply disruption on the other side of the world moved the oil price within hours. Days later, the effect reached fuel queues at home, a reminder of how short the line really is between a distant event and a local pump."
      },
      {
        "type": "h2",
        "text": "The chain, briefly"
      },
      {
        "type": "p",
        "text": "Global price rises, importers pay more, margins tighten, and the squeeze passes down until it reaches the person holding a jerrycan. Each link takes days, not weeks."
      },
      {
        "type": "quote",
        "text": "The world's problems arrive here with the fuel."
      },
      {
        "type": "p",
        "text": "For a country that both produces crude and imports refined fuel, these shocks cut twice, and the second cut is the one drivers feel."
      }
    ]
  },
  {
    "id": "summit",
    "section": "world",
    "cat": "Africa",
    "p": "p4",
    "hed": "What an African trade summit agreed, and what it left unsaid",
    "dek": "The communique was warm. The details, where the real work lives, were thinner.",
    "date": "24 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "An African trade summit closed with a warm communique and thin detail.",
      "why": "Trade between African countries stays low, and what decides it is the border post, not the statement.",
      "you": "Judge the deal by what changes at the border in the coming months, not by the closing speech."
    },
    "body": [
      {
        "type": "p",
        "text": "The summit closed with handshakes and a communique full of the language of cooperation. Read past the warmth, though, and the specifics that decide whether any of it happens were noticeably thin."
      },
      {
        "type": "p",
        "text": "Trade between African nations remains lower than trade with the rest of the world, and every summit promises to fix it. The promising is easy. The customs post at the border is hard."
      },
      {
        "type": "quote",
        "text": "Agreements are signed in capitals and tested at checkpoints."
      },
      {
        "type": "p",
        "text": "Whether this one is different will not be clear from the closing statement. It will be clear at the border, months from now."
      }
    ]
  },
  {
    "id": "tech-ban",
    "section": "world",
    "cat": "Technology",
    "p": "p5",
    "hed": "A global platform's new rule, and the Nigerians it caught off guard",
    "dek": "A policy written in another country changed the livelihoods of creators here overnight.",
    "date": "23 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "A global platform changed a rule with little warning and caught Nigerian creators off guard.",
      "why": "Creators built businesses on rented land and found the landlord could change the locks.",
      "you": "If you earn on a platform, keep a way to reach your audience that you own, such as email or WhatsApp."
    },
    "body": [
      {
        "type": "p",
        "text": "A rule change at one of the big global platforms, announced with little warning, reached Nigerian creators as a shock. Accounts that were businesses one day operated under new terms the next."
      },
      {
        "type": "quote",
        "text": "We built on rented land, and the landlord changed the locks."
      },
      {
        "type": "h2",
        "text": "The exposure nobody priced in"
      },
      {
        "type": "p",
        "text": "The creators who thrived by building large followings had also, without meaning to, made themselves dependent on decisions made far away. Diversifying, several now say, is no longer optional."
      }
    ]
  },
  {
    "id": "students",
    "section": "world",
    "cat": "Diaspora",
    "p": "p6",
    "hed": "The quiet return of Nigerian students who studied abroad",
    "dek": "A generation left to study. A growing share is choosing to come back, and bringing what they learned.",
    "date": "22 July 2026",
    "read": "7 min",
    "lead": false,
    "answer": {
      "what": "A growing share of Nigerians who studied abroad are choosing to come home.",
      "why": "Some found the doors abroad narrower than promised, and others always meant to return.",
      "you": "If you are weighing a return, talk to people who came back; their experience is the best evidence."
    },
    "body": [
      {
        "type": "p",
        "text": "For years the story was one-directional: the brightest left to study and stayed. Lately a quieter countercurrent has appeared, graduates choosing to return, and bringing skills and networks with them."
      },
      {
        "type": "p",
        "text": "The reasons are mixed. Some found the doors abroad narrower than promised. Others always meant to come home. Either way, the return is beginning to register."
      },
      {
        "type": "quote",
        "text": "We did not lose them. We lent them, and some are coming back with interest."
      },
      {
        "type": "p",
        "text": "Whether the trickle becomes a flow depends on what waits for them here, and that, unlike a visa rule, is something the country can actually decide."
      }
    ]
  },
  {
    "id": "derby",
    "section": "sports",
    "cat": "Football",
    "p": "p3",
    "hed": "Ibadan Hawks edge Kano Stallions in the match that rewrote the table.",
    "dek": "A stoppage-time goal, a red card and a title race that suddenly has four contenders.",
    "date": "25 July 2026",
    "read": "5 min",
    "lead": true,
    "answer": {
      "what": "Ibadan Hawks beat Kano Stallions 2-1 with a stoppage-time goal, playing the last twenty minutes with ten men.",
      "why": "The result leaves four clubs within five points of the top with six matches to play.",
      "you": "If you follow the league, the title race is open and every remaining fixture matters."
    },
    "body": [
      {
        "type": "p",
        "text": "Ibadan Hawks beat Kano Stallions 2-1 on Friday night with a goal deep into stoppage time, in a match that began cautiously and finished in uproar."
      },
      {
        "type": "p",
        "text": "The Stallions had the better of the first half and led through a header from a corner. The Hawks drew level after the break, then lost a defender to a red card with twenty minutes left. They held on with ten men, and won it with the last real kick."
      },
      {
        "type": "h2",
        "text": "The table, rewritten"
      },
      {
        "type": "p",
        "text": "The result lifts the Hawks to second, a single point behind the leaders, and drops the Stallions out of the top three. With six matches to play, four clubs are now within five points of the top."
      },
      {
        "type": "quote",
        "text": "We played the last twenty minutes with our hearts. The first seventy, we will talk about in training."
      },
      {
        "type": "p",
        "text": "Both coaches praised the crowd and criticised the pitch, which cut up badly in the second half. The league says it will inspect the surface before the next home fixture."
      }
    ]
  },
  {
    "id": "u17",
    "section": "sports",
    "cat": "Football",
    "p": "p4",
    "hed": "The under-17 side that trains on a school field and still reached the final.",
    "dek": "No floodlights, no bus, and a coach who is also the maths teacher.",
    "date": "24 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "An under-17 side that trains on a school field reached the final and lost on penalties.",
      "why": "They did it on a tiny budget, with a teacher as coach and transport paid by parents.",
      "you": "Local talent needs time, a field and a coach; schools and local traders can supply all three."
    },
    "body": [
      {
        "type": "p",
        "text": "The under-17 squad that reached this week’s final trains on a school field with no floodlights, no changing room and a goalpost held up with rope. They arrived at the tournament by hired minibus, with eighteen players and one coach."
      },
      {
        "type": "p",
        "text": "The coach teaches mathematics during the day. He says the two jobs share a method: break a hard problem into small ones, repeat, and praise the right answer, not just the winner."
      },
      {
        "type": "h2",
        "text": "What the budget buys"
      },
      {
        "type": "p",
        "text": "The team’s whole yearly budget, he told us, is less than a top-flight club spends on boots. Parents contribute transport money, a local trader supplied the kits, and the school lends the field after classes."
      },
      {
        "type": "quote",
        "text": "We do not have facilities. We have time, and eighteen boys who turn up."
      },
      {
        "type": "p",
        "text": "They lost the final on penalties after a draw, and the players were tearful and proud in equal measure. Scouts at the match left with the names of three of them."
      }
    ]
  },
  {
    "id": "sprinter",
    "section": "sports",
    "cat": "Athletics",
    "p": "p6",
    "hed": "A Benin sprinter cut a quarter-second off her best. Her coach credits sleep.",
    "dek": "No new shoes, no new track. The change was eight hours a night.",
    "date": "23 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "A Benin sprinter cut a quarter-second off her best after her coach protected her sleep.",
      "why": "Recovery turns training into speed, and sleep is its cheapest form.",
      "you": "Treat eight hours of sleep as part of your plan, not the first thing you give up."
    },
    "body": [
      {
        "type": "p",
        "text": "A sprinter from Benin shaved a quarter of a second off her personal best at the regional meet, a very large margin at her level. Observers looked for a new shoe, a new diet or a new technique. Her coach pointed at her bedroom."
      },
      {
        "type": "p",
        "text": "Six months ago, he said, she was sleeping five or six hours, split between training, work and a long commute. They rearranged her week, moved her evening session earlier, and protected eight hours of sleep as firmly as any race."
      },
      {
        "type": "h2",
        "text": "Why it works"
      },
      {
        "type": "p",
        "text": "Sports scientists say recovery is where training turns into speed, and sleep is its cheapest form. Athletes who sleep more tend to get injured less, react faster and finish sessions with more left."
      },
      {
        "type": "quote",
        "text": "We trained harder by training less and sleeping more. It sounds like cheating. It is just arithmetic."
      },
      {
        "type": "p",
        "text": "She says the hardest part was saying no to late evenings out. Her coach says the lesson applies far beyond the track, to students and workers who treat sleep as the first thing to sacrifice."
      }
    ]
  },
  {
    "id": "hoops",
    "section": "sports",
    "cat": "Basketball",
    "p": "p1",
    "hed": "A Lagos basketball league added a night game and found a new crowd.",
    "dek": "A 9 p.m. tip-off turned a half-empty hall into a queue around the block.",
    "date": "22 July 2026",
    "read": "4 min",
    "lead": false,
    "answer": {
      "what": "A Lagos basketball league moved one game a week to a 9 p.m. tip-off and sold out.",
      "why": "Late fixtures reach people who work late and could never attend afternoon games.",
      "you": "Look for the late game and the family section; they are cheap and often the liveliest."
    },
    "body": [
      {
        "type": "p",
        "text": "A Lagos basketball league moved one game a week to a 9 p.m. tip-off, expecting little. The first night sold out and the hall’s doors were shut with a queue still outside."
      },
      {
        "type": "p",
        "text": "Organisers say the new crowd is mostly people who work late and could never make the old afternoon fixtures. They arrive from offices and shops, still in work clothes, and stay for the music between quarters."
      },
      {
        "type": "h2",
        "text": "What changed besides the clock"
      },
      {
        "type": "p",
        "text": "The league added a cheap family section, a food stall run by local traders and a half-time shooting contest open to the crowd. Each cost little and gave people a reason to come early and stay late."
      },
      {
        "type": "quote",
        "text": "We did not find new fans. We found fans who had been at work."
      },
      {
        "type": "p",
        "text": "The league’s next step is to stream the late game on a data-light feed, so supporters outside the city can watch. Organisers say the aim is a sustainable league, not a one-night spectacle."
      }
    ]
  },
  {
    "id": "boxing",
    "section": "sports",
    "cat": "Boxing",
    "p": "p5",
    "hed": "Mushin boxing gyms are quietly training the next generation of coaches.",
    "dek": "The champion is rarely the point. The person holding the pads usually is.",
    "date": "21 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "Mushin boxing gyms are training teenagers who go on to coach younger ones.",
      "why": "Their results are counted in attendance and coaches made, not only in champions.",
      "you": "If a gym near you runs youth programmes, it can be a safe place for teenagers after school."
    },
    "body": [
      {
        "type": "p",
        "text": "In a handful of Mushin gyms the headline fighters are not the most interesting people in the room. The most interesting are the former boxers holding the pads, teaching teenagers to jab, to breathe and to walk away."
      },
      {
        "type": "p",
        "text": "Many of the trainers say they stopped competing because of injury, age or money. They stayed because the gym gave young people somewhere safe to be between school and home."
      },
      {
        "type": "h2",
        "text": "A different kind of success"
      },
      {
        "type": "p",
        "text": "One gym tracks its own results with a school-style register. Of forty teenagers who joined last year, thirty-one are still attending and eleven now help coach the younger ones. Trainers say that is the number they care about."
      },
      {
        "type": "quote",
        "text": "I will not make a champion. I might make a man who can run a gym, and that is worth more to this street."
      },
      {
        "type": "p",
        "text": "Local officials have offered to certify the trainers formally, which would let them run youth programmes with small grants. The trainers say they will accept the certificate and keep the pads."
      }
    ]
  },
  {
    "id": "sunday-budget",
    "section": "lifestyle",
    "cat": "Money at home",
    "p": "p3",
    "hed": "The Sunday budget meeting: how one family stopped fighting about money.",
    "dek": "Twenty minutes, one notebook, and a rule that nobody is allowed to be embarrassed.",
    "date": "25 July 2026",
    "read": "6 min",
    "lead": true,
    "answer": {
      "what": "One Lagos family holds a twenty-minute budget meeting every Sunday with a no-blame rule.",
      "why": "A shared set of numbers ended their arguments about money and taught the children what things cost.",
      "you": "Try one notebook with three pages (income, fixed bills, everything else) and end each meeting with one decision."
    },
    "body": [
      {
        "type": "p",
        "text": "Every Sunday after lunch, one Lagos family of five sits at the dining table with a notebook, a calculator and a rule: nobody is allowed to be embarrassed. The meeting lasts twenty minutes and has changed how they talk about money."
      },
      {
        "type": "p",
        "text": "It began after a long argument over school fees. The parents realised they were each arguing from a different set of numbers. The notebook fixed that. Income goes on one page, fixed bills on the next, and everything else on a third page that everyone can read."
      },
      {
        "type": "h2",
        "text": "The three rules"
      },
      {
        "type": "p",
        "text": "The first rule is no blame: every number is simply a fact. The second is that the children listen, so they learn what things cost. The third is that every meeting ends with one decision, however small, written at the bottom of the page."
      },
      {
        "type": "quote",
        "text": "We did not get richer. We got honest, and honest turned out to be calmer."
      },
      {
        "type": "p",
        "text": "Financial counsellors say the habit matters more than the tool. A short, regular, shared look at the numbers removes the dread, and the dread is usually more expensive than the numbers."
      }
    ]
  },
  {
    "id": "church-kitchen",
    "section": "lifestyle",
    "cat": "Food",
    "p": "p6",
    "hed": "Cooking for forty on a Sunday: the quiet economics of a church kitchen.",
    "dek": "Two pots, six volunteers and a spreadsheet nobody admits to keeping.",
    "date": "24 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "A church kitchen in Ibadan feeds forty people each Sunday for the price of one family’s weekly shop.",
      "why": "Planning ahead, buying once and recording every cost keeps the price per plate low.",
      "you": "Plan on Thursday, shop once, cook in order and write every cost down."
    },
    "body": [
      {
        "type": "p",
        "text": "By nine on a Sunday morning, a church kitchen in Ibadan has two enormous pots on the fire and six volunteers who each know exactly where to stand. By one o’clock, forty people have eaten for the price of one family’s weekly shop."
      },
      {
        "type": "p",
        "text": "The cook, a retired caterer, laughs when asked about her method. She buys on Thursday from the same two traders, plans one pot of rice and one of stew, and never throws out the stock."
      },
      {
        "type": "h2",
        "text": "The numbers behind the rice"
      },
      {
        "type": "p",
        "text": "Her costs are written in a worn exercise book: rice by the bag, tomatoes by the basket, gas by the cylinder. She knows the price per plate to the naira, and says she can tell within minutes when a supplier has raised a price."
      },
      {
        "type": "quote",
        "text": "Feeding people well is mostly arithmetic and a little love. Skip either and it shows on the plate."
      },
      {
        "type": "p",
        "text": "Several other churches have asked her to teach her routine. She says the secret is not a recipe but a habit: plan on Thursday, shop once, cook in order, and write everything down."
      }
    ]
  },
  {
    "id": "sleep-city",
    "section": "lifestyle",
    "cat": "Wellbeing",
    "p": "p4",
    "hed": "The honest guide to sleeping better in a noisy city.",
    "dek": "Generators, hawkers and heat: what actually helps, and what is just a nice idea.",
    "date": "23 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "Sleep researchers say a few small habits help in a hot, noisy city.",
      "why": "Most sleep advice assumes a quiet suburb, and this advice fits generators, heat and early hawkers.",
      "you": "Keep a fixed wake time, cool the room, use a fan for steady sound, and see a clinic if you snore loudly or wake gasping."
    },
    "body": [
      {
        "type": "p",
        "text": "Lagos is a hard place to sleep. The heat holds late, the generator next door starts at ten, and the first hawker passes at five. Sleep researchers say none of this is hopeless, but very little advice written for quiet suburbs applies."
      },
      {
        "type": "p",
        "text": "What helps, in their experience, is small and unglamorous. Keep a fixed wake-up time, even on weekends. Keep the room as cool as you can afford. Use a fan for steady, boring sound that hides sudden noise."
      },
      {
        "type": "h2",
        "text": "What does not help"
      },
      {
        "type": "p",
        "text": "Late-night phone use, heavy meals near bedtime and caffeine after about two in the afternoon all work against you. So does lying in bed worrying. If you cannot sleep after twenty minutes, they suggest getting up and doing something dull in low light until you feel tired."
      },
      {
        "type": "quote",
        "text": "You do not need a perfect night. You need a repeatable one."
      },
      {
        "type": "p",
        "text": "Doctors add one caution: if you snore loudly, wake gasping or feel exhausted despite long nights, see a clinic. Those are signs of conditions worth treating, not habits to push through."
      }
    ]
  },
  {
    "id": "dinner-phones",
    "section": "lifestyle",
    "cat": "Family",
    "p": "p5",
    "hed": "Phones at the dinner table: what three families agreed on.",
    "dek": "No two households chose the same rule. All three found the same thing.",
    "date": "22 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "Three families tried different phone rules at dinner and reported a similar effect.",
      "why": "Meals lengthened and conversation moved from logistics to stories.",
      "you": "Choose one rule you can actually keep, and follow it yourself first."
    },
    "body": [
      {
        "type": "p",
        "text": "We asked three Nigerian families to try a small experiment: change one thing about phones at dinner, and tell us what happened after a month. They chose three different rules, and reported something similar."
      },
      {
        "type": "p",
        "text": "The first family put all phones in a basket during the meal. The second allowed phones only to look up something the table was discussing. The third kept the phones but agreed to turn them face down, with a small joke fine for anyone who picked one up."
      },
      {
        "type": "h2",
        "text": "What they noticed"
      },
      {
        "type": "p",
        "text": "Meals got a little longer. Conversations moved from logistics toward stories. Children, who had been the quietest at the table, started to talk more once the adults stopped looking down."
      },
      {
        "type": "quote",
        "text": "The rule was never really about the phone. It was about whether anyone at the table felt looked at."
      },
      {
        "type": "p",
        "text": "None of the families called the experiment a cure. All three kept it. The common advice from the parents was to choose a rule you can actually keep, and to follow it yourself first."
      }
    ]
  },
  {
    "id": "side-hustle",
    "section": "lifestyle",
    "cat": "Faith and work",
    "p": "p3",
    "hed": "Can you run a side business and still keep a day of rest? Four people answer.",
    "dek": "A baker, a driver, a tutor and a tailor on the line between diligence and exhaustion.",
    "date": "21 July 2026",
    "read": "7 min",
    "lead": false,
    "answer": {
      "what": "Four people explained how they keep a day of rest while running a side business.",
      "why": "Those who decided in writing and told their customers in advance kept it best.",
      "you": "Write down what your rest day means, tell your customers, and ask one person to hold you to it."
    },
    "body": [
      {
        "type": "p",
        "text": "Many people in Nigeria now hold a job and a side business, and many of them are also trying to keep one day a week for rest and worship. We asked four people how they manage it, and whether it can really be done."
      },
      {
        "type": "p",
        "text": "The baker closes her ordering line on Saturday night and opens it again on Monday. The driver turns off his app on Sunday morning, and says he has never regretted it. The tutor books no lessons on Sunday. The tailor, the most candid, said he has failed more often than he has kept it."
      },
      {
        "type": "h2",
        "text": "What the four had in common"
      },
      {
        "type": "p",
        "text": "All four decided in advance, in writing, what the rest day meant. They told their customers, so no one was surprised. And each had one person who would notice if the rule slipped."
      },
      {
        "type": "quote",
        "text": "Rest is not what you do when the work is finished. It is what keeps the work from finishing you."
      },
      {
        "type": "p",
        "text": "None of the four claimed it is easy. Each said that the first month cost them income, and that by the third month their customers had adjusted. The tailor says he will try again, with a friend to hold him to it."
      }
    ]
  },
  {
    "id": "crusade",
    "section": "church",
    "cat": "Ministry",
    "p": "p3",
    "hed": "Inside the crusade that filled a stadium in Ibadan",
    "dek": "Four nights, a crowd that surprised the organisers, and a logistics story worth telling.",
    "date": "25 July 2026",
    "read": "6 min",
    "lead": true,
    "answer": {
      "what": "A four-night crusade in Ibadan drew a crowd larger than its venue was built for.",
      "why": "The logistics of feeding, parking, water and a safe journey home decided whether it worked.",
      "you": "If you plan a large event, plan for the crowd you hope for, not the one you expect."
    },
    "body": [
      {
        "type": "p",
        "text": "By the second night the organisers had stopped counting and started managing. The Ibadan crusade had drawn a crowd larger than the venue was built for, and the story of the week became as much about logistics as about the message."
      },
      {
        "type": "h2",
        "text": "Moving a crowd that size"
      },
      {
        "type": "p",
        "text": "Feeding, parking, water, and the simple problem of getting tens of thousands home safely after midnight, none of it makes the highlight reel, and all of it decides whether a gathering is remembered as a blessing or a warning."
      },
      {
        "type": "quote",
        "text": "We prepared for a full house. We did not prepare for two."
      },
      {
        "type": "p",
        "text": "What the organisers got right was delegation: a volunteer structure that pushed decisions down to the people standing where the problem was. What they would change, they admit, is the counting. Nobody agrees on the number, and everyone agrees it was more than expected."
      }
    ]
  },
  {
    "id": "album",
    "section": "church",
    "cat": "Gospel music",
    "p": "p6",
    "hed": "The worship album that charted without a label behind it",
    "dek": "Recorded in a church hall in Benin over three weekends. Now the most streamed gospel release of the quarter.",
    "date": "25 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "A worship album recorded in a Benin church hall over three weekends is the quarter’s most streamed gospel release.",
      "why": "It reached the top with no label and no marketing budget, helped by its raw, unpolished sound.",
      "you": "Independent artists can reach listeners directly; a good song can outrun a budget."
    },
    "body": [
      {
        "type": "p",
        "text": "There was no label, no marketing budget, and no plan beyond finishing the songs. Three weekends in a church hall in Benin produced a worship album that is now the most streamed gospel release of the quarter."
      },
      {
        "type": "quote",
        "text": "We were not making a product. We were making a record of what happened in that room."
      },
      {
        "type": "h2",
        "text": "Why it travelled"
      },
      {
        "type": "p",
        "text": "The people closest to it credit the rawness. No polish, no click track, a choir that occasionally runs ahead of the band. In an industry that spends heavily to sound expensive, sounding real turned out to be the rarer thing."
      },
      {
        "type": "p",
        "text": "The labels are calling now. The question the group is weighing is whether the next record can keep what made this one move, once there is a budget telling it what to be."
      }
    ]
  },
  {
    "id": "merger",
    "section": "church",
    "cat": "Ministry",
    "p": "p5",
    "hed": "Why three Lagos churches are merging their youth services",
    "dek": "Attendance was not the problem. The buildings were. What the merger signals for the city.",
    "date": "24 July 2026",
    "read": "7 min",
    "lead": false,
    "answer": {
      "what": "Three Lagos churches on one road will run a single combined youth service.",
      "why": "The cause was growth, not decline: each had outgrown its own hall on Sunday evenings.",
      "you": "If your congregation is crowded, pooling space may work better than competing for it."
    },
    "body": [
      {
        "type": "p",
        "text": "Three congregations on the same stretch of road have agreed to run one combined youth service. The reflex reading is decline. The real reason is the opposite."
      },
      {
        "type": "p",
        "text": "Each had outgrown its own hall on a Sunday evening. Rather than three cramped rooms, they pooled into one venue large enough to hold the lot, on rotation."
      },
      {
        "type": "quote",
        "text": "We were not shrinking. We were tripping over each other."
      },
      {
        "type": "h2",
        "text": "A pattern, not a one-off"
      },
      {
        "type": "p",
        "text": "Pastors across the city are watching. If shared space works here, the model, several buildings, one gathering, solves a problem a lot of growing churches quietly have."
      }
    ]
  },
  {
    "id": "colleges",
    "section": "church",
    "cat": "Education",
    "p": "p3",
    "hed": "Bible colleges are quietly cutting their fees",
    "dek": "Enrolment fell for three straight years. Six institutions responded the same way, and none announced it.",
    "date": "24 July 2026",
    "read": "6 min",
    "lead": false,
    "answer": {
      "what": "Six Bible colleges have cut their fees after three straight years of falling enrolment.",
      "why": "None announced it; the cuts only show when you compare fee schedules year to year.",
      "you": "If you are weighing a course, compare this year’s fees with last year’s and ask what has changed."
    },
    "body": [
      {
        "type": "p",
        "text": "No press releases went out. But compare this year's fee schedules against last year's and the pattern is plain: six Bible colleges have cut what they charge, some sharply."
      },
      {
        "type": "p",
        "text": "Three straight years of falling enrolment forced the question every institution eventually faces, whether a full classroom at a lower fee beats a half-empty one at the old rate."
      },
      {
        "type": "quote",
        "text": "A calling should not be priced out of reach of the called."
      },
      {
        "type": "p",
        "text": "Whether lower fees bring students back is the test the next intake will settle."
      }
    ]
  },
  {
    "id": "producers",
    "section": "church",
    "cat": "Gospel music",
    "p": "p6",
    "hed": "The four producers behind half of this year's gospel hits",
    "dek": "The same names keep appearing in the credits. We tracked them down and asked how the sound changed.",
    "date": "23 July 2026",
    "read": "5 min",
    "lead": false,
    "answer": {
      "what": "Four producers keep appearing in the credits of this year’s biggest gospel releases.",
      "why": "A few rooms are quietly shaping the sound of what congregations sing.",
      "you": "Read the credits on the songs you love; they show who is shaping the sound."
    },
    "body": [
      {
        "type": "p",
        "text": "Read the fine print on this year's biggest gospel releases and four names keep recurring. Between them, a handful of producers have shaped most of what the country has been singing."
      },
      {
        "type": "quote",
        "text": "The song belongs to the church. The sound, quietly, belongs to a few rooms."
      },
      {
        "type": "h2",
        "text": "How the sound shifted"
      },
      {
        "type": "p",
        "text": "They describe a move away from the big, wall-of-sound arrangement toward something sparer, built to carry a phone speaker as easily as a cathedral. The music followed the listener, and the listener is on a phone."
      }
    ]
  },
  {
    "id": "succession",
    "section": "church",
    "cat": "Ministry",
    "p": "p5",
    "hed": "What happens to a church when the founder finally retires",
    "dek": "Three ministries handled succession well. One did not. What separated them.",
    "date": "22 July 2026",
    "read": "9 min",
    "lead": false,
    "answer": {
      "what": "We studied four ministries whose founders stepped back. Three handled it well and one did not.",
      "why": "Succession is the hardest thing a ministry does and the one it prepares for least.",
      "you": "If you lead a ministry, name and prepare a successor years ahead and step back in stages."
    },
    "body": [
      {
        "type": "p",
        "text": "Succession is the hardest thing a ministry does, and the one it prepares for least. We looked at four that reached the moment a founder steps back, and asked what made the difference."
      },
      {
        "type": "h2",
        "text": "What the three got right"
      },
      {
        "type": "p",
        "text": "They started early, named the successor clearly, and let the founder step back in stages rather than all at once. Boring, deliberate, and effective."
      },
      {
        "type": "quote",
        "text": "A handover is not an event. It is a season, and seasons cannot be rushed."
      },
      {
        "type": "p",
        "text": "The fourth left it late, kept the choice ambiguous, and the ambiguity did the damage. The lesson the other three teach is that the work of succession is done years before anyone announces it."
      }
    ]
  }
];
