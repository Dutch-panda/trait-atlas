// Original O*NET Mini-IP content, USDOL/ETA. See ONET-NOTICE.md.
export const nativeInterestVersion="onet-mini-ip-30-native-en-v1"
export const interestQuestions=[
  {
    "id": 1,
    "area": "R",
    "text": "Build kitchen cabinets"
  },
  {
    "id": 2,
    "area": "I",
    "text": "Develop a new medicine"
  },
  {
    "id": 3,
    "area": "A",
    "text": "Write books or plays"
  },
  {
    "id": 4,
    "area": "S",
    "text": "Help people with personal or emotional problems"
  },
  {
    "id": 5,
    "area": "E",
    "text": "Manage a department within a large company"
  },
  {
    "id": 6,
    "area": "C",
    "text": "Install software across computers on a large network"
  },
  {
    "id": 7,
    "area": "R",
    "text": "Repair household appliances"
  },
  {
    "id": 8,
    "area": "I",
    "text": "Study ways to reduce water pollution"
  },
  {
    "id": 9,
    "area": "A",
    "text": "Compose or arrange music"
  },
  {
    "id": 10,
    "area": "S",
    "text": "Give career guidance to people"
  },
  {
    "id": 11,
    "area": "E",
    "text": "Start your own business"
  },
  {
    "id": 12,
    "area": "C",
    "text": "Operate a calculator"
  },
  {
    "id": 13,
    "area": "R",
    "text": "Assemble electronic parts"
  },
  {
    "id": 14,
    "area": "I",
    "text": "Conduct chemical experiments"
  },
  {
    "id": 15,
    "area": "A",
    "text": "Create special effects for movies"
  },
  {
    "id": 16,
    "area": "S",
    "text": "Perform rehabilitation therapy"
  },
  {
    "id": 17,
    "area": "E",
    "text": "Negotiate business contracts"
  },
  {
    "id": 18,
    "area": "C",
    "text": "Keep shipping and receiving records"
  },
  {
    "id": 19,
    "area": "R",
    "text": "Drive a truck to deliver packages to offices and homes"
  },
  {
    "id": 20,
    "area": "I",
    "text": "Examine blood samples using a microscope"
  },
  {
    "id": 21,
    "area": "A",
    "text": "Paint sets for plays"
  },
  {
    "id": 22,
    "area": "S",
    "text": "Do volunteer work at a non-profit organization"
  },
  {
    "id": 23,
    "area": "E",
    "text": "Market a new line of clothing"
  },
  {
    "id": 24,
    "area": "C",
    "text": "Inventory supplies using a hand-held computer"
  },
  {
    "id": 25,
    "area": "R",
    "text": "Test the quality of parts before shipment"
  },
  {
    "id": 26,
    "area": "I",
    "text": "Develop a way to better predict the weather"
  },
  {
    "id": 27,
    "area": "A",
    "text": "Write scripts for movies or television shows"
  },
  {
    "id": 28,
    "area": "S",
    "text": "Teach a high-school class"
  },
  {
    "id": 29,
    "area": "E",
    "text": "Sell merchandise at a department store"
  },
  {
    "id": 30,
    "area": "C",
    "text": "Stamp, sort, and distribute mail for an organization"
  }
]
export function scoreInterestAnswers(answers){
 if(!Array.isArray(answers)||answers.length!==30||answers.some(v=>!Number.isInteger(v)||v<1||v>5))throw new Error("Answer all 30 questions.")
 const scores={R:0,I:0,A:0,S:0,E:0,C:0}
 interestQuestions.forEach((q,i)=>{scores[q.area]+=answers[i]-1})
 return scores
}
