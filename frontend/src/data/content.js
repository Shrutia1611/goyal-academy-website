import { IndianRupee, BookOpen, Clock, BookMarked } from "lucide-react";

export const BRAND = {
  name: "Goyal Academy",
  tagline: "An Investment In Knowledge Pays The Best Interest.",
  slogans: ["Learn. Grow. Succeed.", "Learn. Practice. Succeed.", "Learning, Growing, Achieving Together."],
  website: "www.goyalacademy12.com",
  instagram: "https://www.instagram.com/goyalacademy2212/",
  instagramHandle: "@goyalacademy2212",
  youtube: "https://www.youtube.com/@SunnyGoyalClasses",
  phones: ["9711177809", "7760360246", "9039177809"],
  englishGroomingPhone: "9424562299",
};

export const PROGRAMS = [
  { name: "IIT-JEE", tone: "violet", detail: "Maths · Physics · Chemistry", tag: "Engineering" },
  { name: "NEET", tone: "teal", detail: "Biology · Chemistry · Physics", tag: "Medical" },
  { name: "Foundation", tone: "berry", detail: "Classes 1st – 10th · All subjects", tag: "School" },
  { name: "Commerce", tone: "gold", detail: "11th – 12th · Accounts · Eco · BST · Applied Maths", tag: "IPMAT / CUET" },
];

export const DRIVE_GROUPS = [
  { group: "Class 6th", kind: "Class" }, { group: "Class 7th", kind: "Class" }, { group: "Class 8th", kind: "Class" },
  { group: "Class 9th", kind: "Class" }, { group: "Class 10th", kind: "Class" },
  { group: "Class 11th Commerce", kind: "Class" }, { group: "Class 12th Commerce", kind: "Class" },
  { group: "Class 11th PCM", kind: "Class" }, { group: "Class 12th PCM", kind: "Class" },
  { group: "Class 11th PCB", kind: "Class" }, { group: "Class 12th PCB", kind: "Class" },
  { group: "Applied Maths", kind: "Course" }, { group: "IPMAT", kind: "Course" }, { group: "CUET", kind: "Course" },
  { group: "NPAT", kind: "Course" }, { group: "SET", kind: "Course" },
];

export const PROGRAM_LIST = [
  "Classes 1–6",
  "Classes 7–10",
  "11th–12th Commerce, Applied Maths",
  "11th–12th PCM, PCB",
  "IPMAT, CUET, NPAT, SET",
];

export const CATEGORIES = [
  { id: "syllabus", tone: "teal", icon: BookMarked, title: "Syllabus", desc: "What we cover, class by class." },
  { id: "courses", tone: "violet", icon: BookOpen, title: "Courses Offered", desc: "Every class, every stream." },
  { id: "fees", tone: "gold", icon: IndianRupee, title: "Fees", desc: "Full fee table & payment options." },
  { id: "timings", tone: "berry", icon: Clock, title: "Batch Timings", desc: "Class-wise batch hours." },
];

export const FEES = [
  { course: "Class 7", fee: "₹45,000" },
  { course: "Class 8", fee: "₹45,000" },
  { course: "Class 9", fee: "₹48,000" },
  { course: "Class 10", fee: "₹48,000" },
  { course: "Applied Maths (Class 11 / 12)", fee: "₹32,000 each" },
  { course: "Core Mathematics (Class 11 / 12)", fee: "₹48,000 each" },
  { course: "IIT Mathematics (Class 11 / 12)", fee: "₹60,000 each" },
  { course: "Commerce (Class 11 / 12)", fee: "₹48,000 each" },
  { course: "IPMAT / NMIMS / CET / CUET", fee: "₹1,21,000", note: "2-year course fee" },
];

export const FEE_NOTE = "Fees should never be a barrier for a deserving student. If your current financial situation makes it difficult, please talk to us openly — we'll try to find a solution that understands your situation.";

export const TIMINGS = [
  { cls: "3rd to 6th class", time: "5:00 PM – 7:00 PM" },
  { cls: "7th and 8th class", time: "6:30 PM – 8:00 PM" },
  { cls: "9th and 10th class", time: "5:00 PM – 6:30 PM" },
  { cls: "11th Core/Applied Maths", time: "4:00 PM – 5:00 PM" },
  { cls: "12th Core/Applied Maths", time: "3:00 PM – 4:00 PM" },
  { cls: "IPMAT", time: "6:30 PM – 8:00 PM" },
];

export const TERMS = [
  "The Academy is not responsible for any incident occurring outside its premises.",
  "Phones cannot be answered during class hours — parents should coordinate and check WhatsApp daily for updates.",
  "Mobile phones are not allowed inside the classroom; students carrying one must leave it outside.",
  "Homework load is kept minimal by design; students wanting extra practice may take additional worksheets (to be signed by parents once completed).",
  "No guarantee of marks is given or implied — only honest, diligent teaching. Students/parents may discontinue if satisfactory improvement isn't seen.",
  "Students arriving on Activa/two-wheelers (where not legally permitted) do so at their own responsibility — the Academy holds no liability.",
];

export const COURSES = [
  { group: "Classes 1st – 6th", detail: "All Subjects" },
  { group: "Classes 7th – 10th", detail: "Maths, Science, Social Science" },
  { group: "Class 11th & 12th", detail: "Commerce, Applied Maths, Core Maths (IIT)" },
  { group: "Class 11th & 12th", detail: "Physics, Chemistry, Biology, Maths (School Boards)" },
  { group: "IIT-JEE", detail: "Physics, Chemistry, Maths" },
  { group: "NEET", detail: "Physics, Chemistry, Botany, Zoology" },
  { group: "IPMAT / NMIMS-NPAT / SET / CUET-UG", detail: "Entrance preparation — 2-year program" },
];

export const SYLLABUS = [
  { group: "Class 1st to 6th", detail: "All subjects" },
  { group: "Class 7th to 10th", detail: "Maths, Science, Social Studies" },
  ...COURSES.slice(2),
];

export const USP = [
  { title: "Expert Faculty", desc: "Experienced. Dedicated. Inspiring." },
  { title: "Result-Oriented", desc: "Concept Clarity. Better Scores." },
  { title: "Student-Centric", desc: "Motivation. Support. Success." },
  { title: "Small Batch Size", desc: "Limited students per batch, better teacher interaction, individual focus for every student." },
  { title: "15:1 Student–Faculty Ratio", desc: "Every student is seen, heard and guided — personally." },
  { title: "Founder-Led Mentorship", desc: "A civil-service aspirant & engineer (NIT, 91% PCM) bringing rigor and mentorship to every classroom." },
];

export const REASONS = [
  { title: "15:1 Student–Faculty Ratio", desc: "One mentor for every fifteen students — nobody gets lost in the crowd." },
  { title: "Small Batch Sizes", desc: "Limited students per batch. Better interaction. Individual focus for every child." },
  { title: "Expert, Dedicated Faculty", desc: "Experienced teachers who teach not just with minds, but with their hearts." },
  { title: "Result-Oriented Teaching", desc: "Concept clarity first — better scores follow naturally." },
  { title: "Founder-Led Mentorship", desc: "Sunny Goyal — NIT Karnataka engineer, MPPSC 2019 (Prelims & Mains) — mentors personally." },
  { title: "Backlog & Self-Study Hours", desc: "Dedicated extra class time for sheets, notes, tests and self-study." },
  { title: "Career Counselling Built-In", desc: "Govt Jobs, IPMAT, IIT, NEET — the right guidance at the right time." },
  { title: "English Grooming Classes", desc: "A dedicated specialist with 15 years of experience builds communication confidence." },
  { title: "Three Campuses Across Indore", desc: "Quality education, close to home — Navlakha, Janki Nagar & Shivjoti Nagar." },
  { title: "Values Beyond Marks", desc: "Festivals, community bonding and our Blind School initiative shape character, not just scores." },
];

export const FACULTY = [
  { name: "Suchita Bansal", subject: "Commerce", lines: ["B.Com, B.Ed, MTT (Montessori Teachers Training)"] },
  { name: "Dakshita Shrivastava", lines: ["B.Sc (Biotechnology, Chemistry), M.Sc Chemistry (Pursuing)"] },
  { name: "Khushi Mangal", lines: ["B.Voc in Banking and Finance", "B.Ed (Pursuing)", "MBA in Finance (Pursuing)"] },
  { name: "Lavanya ma'am", lines: ["BBA (FT), B.Ed (Pursuing)"] },
  { name: "Rajesh Deshmukh", subject: "Maths", lines: ["BBA (FT), B.E. Civil Engineering, B.Ed (Pursuing)"] },
  { name: "Kalpana Rathore", lines: ["M.A (Geography), MBA (HR)"] },
  { name: "Ananya Patel ma'am", lines: ["B.A. (History Major)"] },
  { name: "Ankit Pasari", lines: ["MBA (ITM, Mumbai)", "Online Educator / Visiting Lecturer"] },
  { name: "Smrati Goyal", lines: ["B.Com (Hons.)", "MBA (Financial Management)"] },
  { name: "Chakresh Sir", lines: [] },
  { name: "Gaurav Makode", lines: ["Pursuing BDS, 2nd Year"] },
  { name: "Aditi ma'am", lines: [] },
  { name: "Kunal Bansal", lines: ["Pursuing BDS (Bachelor of Dental Surgery)"] },
];

export const TERMS_EN = [
  "Phone calls will be handled by the management team. The Director (Sir) will not personally attend to calls; all queries should be directed to and will be addressed by management.",
  "Attendance at PTMs is compulsory for all parents.",
  "The academy has no connection with, and takes no responsibility for, school-related work. School homework, school worksheets, and school tests will not be addressed, solved, or assisted with at the academy.",
  "The academy does not teach Hindi, AI, English, or French. Only Mathematics, Science, and Social Studies are taught, and strictly according to the academy's own curriculum.",
  "Every school follows a different syllabus, test schedule, and course structure. The academy does not align its teaching with any individual school's calendar. It follows its own courses, syllabus, and test schedule, independent of any school.",
  "Fees are fixed and non-negotiable. There will be no bargaining on fee amounts.",
  "If fees are not paid on time, the student's access/enrollment will be removed from the system.",
  "In the case of indiscipline, or if the Director/faculty has any concern regarding a student's conduct, the management reserves the right to remove/expel the student from the academy at any time, without prior notice.",
  "If a student travels to the academy on a two-wheeler (e.g., Activa) without a valid license, the academy holds no responsibility for this; it remains entirely the student's/parent's responsibility.",
  "Parents are required to check their child's notebook daily and provide their signature as confirmation.",
  "Any topics missed by a student will be covered/completed at the end of the course or session — not in the middle of an ongoing session.",
  "The academy operates according to the Director's decisions and policies. Parents/students are advised to take admission only after careful consideration of these terms.",
  "Parents and students are expected to communicate with faculty members respectfully at all times.",
];

export const TERMS_HI = [
  "किसी भी समस्या या शिकायत के लिए अभिभावक सीधे विषय-शिक्षक से बात न करें। इसके लिए मैनेजमेंट/प्रबंधन शिक्षक से संपर्क करें।",
  "PTM (Parent-Teacher Meeting) में उपस्थित होना अनिवार्य है।",
  "स्कूल का होमवर्क और स्कूल की वर्कशीट Goyal Academy में नहीं करवाई जाएगी।",
  "हिंदी, AI और इंग्लिश का कार्य/क्लास Goyal Academy में नहीं करवाया जाएगा। केवल Maths, Social Science और Science का कार्य Academy के साप्ताहिक सिलेबस के अनुसार करवाया जाएगा।",
  "फीस निर्धारित रहेगी, इसमें किसी प्रकार की बार्गेनिंग नहीं होगी। फीस समय पर जमा करना अनिवार्य है। समय पर फीस जमा नहीं होने पर सॉफ्टवेयर/सिस्टम से सुविधा हटा दी जाएगी।",
  "किसी भी प्रकार की अनुशासनहीनता या विद्यार्थी से संबंधित समस्या होने पर संबंधित शिक्षक से बात की जाएगी। शिक्षक को समस्या का समाधान करने का पूरा अधिकार होगा और इस दौरान किसी प्रकार का अनावश्यक विवाद या बहस नहीं की जाएगी।",
  "बाइक से आने वाले विद्यार्थियों के पास वैध ड्राइविंग लाइसेंस होना अनिवार्य है। सभी विद्यार्थियों को यातायात एवं सुरक्षा नियमों का पालन करना होगा।",
  "विद्यार्थियों की कॉपियाँ प्रतिदिन चेक की जाएँगी और अभिभावकों से नियमित रूप से हस्ताक्षर करवाए जाएँगे।",
  "यदि किसी विद्यार्थी का कोई टॉपिक छूट जाता है, तो विद्यार्थी की जिम्मेदारी होगी कि वह उस टॉपिक को पूरा करे और छूटा हुआ कार्य समय पर पूरा करे।",
  "Academy में एडमिशन से संबंधित प्रक्रिया एवं चार्ट के अनुसार ही प्रवेश दिया जाएगा। एडमिशन की निर्धारित तिथि एवं प्रक्रिया का पालन करना अनिवार्य होगा।",
  "सभी विद्यार्थियों को सभी शिक्षकों एवं स्टाफ के साथ सम्मानपूर्वक व्यवहार करना अनिवार्य है।",
  "विद्यार्थियों के अच्छे अंक सुनिश्चित करने के लिए नियमित उपस्थिति, कक्षा में सक्रिय सहभागिता, दिए गए कार्य को समय पर पूरा करना तथा Academy के नियमों का पालन करना आवश्यक है।",
];

export const VISION_MISSION = {
  vision: "To be Indore's most trusted learning home — where every child discovers the joy of understanding, builds unshakeable concepts, and grows into a confident, curious and compassionate individual ready for any examination and for life.",
  mission: "To nurture academic excellence and all-round development through small batches, caring and committed teachers, concept-first teaching, honest guidance and a disciplined, encouraging environment — so that every student is seen, heard and helped to blossom.",
};

export const RESULTS_12 = [
  { name: "Peehu Gupta", scores: [["Economics", 93], ["Accounts", 81], ["Business Studies", 83]], highest: 93 },
  { name: "Kabeer", scores: [["Accounts", 95], ["Economics", 86], ["Business Studies", 81], ["Applied Maths", 70]], highest: 95 },
  { name: "Tushar Sharma", scores: [["Economics", 90], ["Accounts", 88], ["Business Studies", 71], ["Applied Maths", 70]], highest: 90 },
];

export const RESULTS_10 = [
  ["Daksh Jhiriwal", "92 / 97 / 98"], ["Anvita Hardia", "95 / 97 / 93"], ["Unnati Chouhan", "93 / 88 / 75"],
  ["Ridhima Khandelwal", "94 / 82 / 73"], ["Vatsh Agrawal", "87 / 97 / 98"], ["Atharv Agrawal", "69 / 86 / 60"],
  ["Swasti Trivedi", "82 / 81 / –"], ["Avni", "91 / 93 / 84"], ["Kushal", "97 / 90 / 86"],
  ["Garvit Betala", "85 / 76 / 73"], ["Shourya Trivedi", "89 / 82 / 71"], ["Siddharth Vyas", "71 / 76 / 79"],
  ["Hitisha Agrawal", "83 / 72 / 80"], ["Dhruv Goyal", "76 / 72 / 87"], ["Vinisha Kabra", "91 / 92 / 80"],
  ["Sudhiksha Jindal", "85 / 71 / 77"], ["Eva Garg", "77 / 70 / 68"], ["Labdhi", "80%"],
  ["Jiya Bansal", "85 / 79 / –"], ["Nandini", "70%"], ["Dhairya", "83 / 84 / 84"],
  ["Kumkum", "80%"], ["Heeral Joshi", "75%"], ["Dolly", "67%"],
  ["Anika Jhiriwal", "86 / 91 / 76"], ["Arav", "65%"], ["Atharv M", "56%"],
  ["Akshit", "52%"], ["Jainam", "60%"], ["Ansh Goyan", "56%"],
];

export const ACHIEVERS = [
  "Rhytham Goyal", "Vaishnavi Agrawal", "Saksham Solanki", "Tushar Sharma", "Madhur Agrawal",
  "Athang Dixit", "Divyansh Agrawal", "Ansh Goyan", "Amresh Agrawal", "Ridhima Khandelwal",
  "Rajveer Soni", "Peehu Gupta", "Kanishka Saini", "Shivani Mahajan", "Kabir",
  "Shivansh Mishra", "Sidharth Vyas", "Nandini Sharma", "Bhavyata Khandelwal",
];

export const CAREERS = [
  { title: "Accounting & Finance", roles: ["Accountant", "Senior Accountant", "Finance Executive", "Finance Manager", "CFO"] },
  { title: "Chartered Accountancy (CA)", roles: ["CA Student", "Articleship", "Chartered Accountant", "Tax Consultant", "Audit Partner"] },
  { title: "Banking & Financial Services", roles: ["Bank Clerk", "Bank PO", "Credit Analyst", "Relationship Manager", "Branch Manager"] },
  { title: "Investment & Stock Market", roles: ["Research Analyst", "Equity Analyst", "Investment Advisor", "Portfolio Manager", "Wealth Manager"] },
  { title: "Taxation & GST", roles: ["GST Executive", "Tax Associate", "GST Consultant", "Tax Manager", "Tax Advisor"] },
  { title: "Company Secretary (CS)", roles: ["CS Executive", "Compliance Officer", "Legal & Secretarial", "Corporate Advisor", "Company Secretary"] },
  { title: "Law (LLB)", roles: ["Legal Associate", "Corporate Lawyer", "Tax Lawyer", "Compliance Expert", "Legal Consultant"] },
  { title: "Digital Marketing", roles: ["SEO Executive", "Social Media Manager", "Performance Marketer", "Digital Strategist", "Agency Owner"] },
  { title: "Data & Business Analytics", roles: ["Data Analyst", "Business Analyst", "Financial Analyst", "BI Analyst", "Analytics Manager"] },
  { title: "Entrepreneurship", roles: ["Freelancer", "Startup Founder", "Business Owner", "Investor", "Entrepreneur"] },
];

export const CAREER_REALITY = "Commerce is not only B.Com + Accountant. Multiple paths, unlimited opportunities. Choose your interest, build your skills, stay consistent, keep growing.";

export const EXAM_PATTERN = [
  { label: "Main Sections", ipmat: "QA-MCQ, QA-Short Answer, Verbal Ability", npat: "Quant & Numerical Ability, Reasoning & GI, English", set: "General English, Quant, GA, Analytical & Logical Reasoning", cuet: "Language + chosen domain subjects + General Aptitude" },
  { label: "Pattern", ipmat: "3 sections × 40 min", npat: "120 Q / 100 min", set: "60 Q / 60 min", cuet: "Subject-wise CBT" },
  { label: "Maths Level", ipmat: "Highest", npat: "Moderate", set: "Moderate", cuet: "Depends on subjects" },
  { label: "Negative Marking", ipmat: "Yes in MCQ; No in QA-SA", npat: "No", set: "Generally No", cuet: "Depends on current NTA pattern" },
];

export const SYLLABUS_OVERLAP = [
  ["Number System", 3, 3, 2, 2], ["Percentage", 3, 3, 3, 3], ["Profit & Loss", 3, 3, 3, 3],
  ["Ratio & Proportion", 3, 3, 3, 3], ["Average", 3, 3, 3, 3], ["Time-Speed-Distance", 3, 3, 3, 3],
  ["Time & Work", 3, 3, 3, 3], ["Algebra", 3, 3, 2, 2], ["Geometry", 3, 2, 2, 2],
  ["Mensuration", 2, 2, 2, 2], ["Permutation & Combination", 3, 2, 2, 2], ["Probability", 3, 2, 1, 1],
  ["Data Interpretation", 3, 3, 3, 3], ["Logical Reasoning", 2, 3, 3, 3], ["Reading Comprehension", 3, 3, 3, 3],
  ["Grammar / Vocabulary", 3, 3, 3, 3], ["General Awareness", 0, 3, 3, 3],
];

export const PREP_STRATEGY = [
  { title: "Core Mathematics", desc: "Arithmetic, Algebra, Geometry, Number System, Modern Maths, Data Interpretation" },
  { title: "Common Aptitude", desc: "Logical Reasoning, Analytical Reasoning, Data Interpretation, Reading Comprehension" },
  { title: "English", desc: "Reading Comprehension, Vocabulary, Grammar, Para-jumbles, Sentence Correction" },
  { title: "Additional Modules", desc: "SET: GA · CUET: GAT + domain subjects · NPAT: speed-based Quant+Reasoning · IPMAT: higher-level Quant + strong Verbal" },
];

export const PREP_TIP = "For Class 11–12 students, build IPMAT-level Quant & English first (strong common base), then add GK/SET and CUET-specific prep.";

export const NOTES_GROUPS = [
  { group: "Class 1st – 6th", detail: "All subjects — worksheets, chapter notes & practice sheets" },
  { group: "Class 7th – 10th", detail: "Maths, Science & Social Science — notes, sheets & tests" },
  { group: "Class 11th – 12th", detail: "Commerce, Applied & Core Maths, Science — boards + entrance material" },
  { group: "IPMAT / CUET", detail: "Quant, Verbal, LR & GA modules for the 2-year program" },
];

export const CAMPUSES = [
  { id: "campus-1", name: "Campus 1 — Main Office", area: "Janki Nagar, Navlakha", address: "112, Eish Kripa Building, Janki Nagar, Near Ram Mandir, Navlakha, Indore" },
  { id: "campus-2", name: "Campus 2 — Junior Play School", area: "Janki Nagar", address: "Junior Play School, 72 Janki Nagar, Indore" },
  { id: "campus-4", name: "Campus 3 — New Campus (Shivmoti)", area: "Shivjoti Nagar, Navlakha", address: "9A, B.J. Vihar Colony, Opposite Shantikunj Apartment, Shivjoti Nagar, Navlakha, Indore" },
];

export const QUOTES = {
  founder: "Students don't need a perfect teacher. Students need a happy teacher, who's gonna make them excited to come to school and grow a love for learning.",
  vision: "The right guidance at the right time can change a student's life.",
  message: "The core purpose of education is to provide children with a learning environment which brings out the best in them. We believe that every child is possessed with a unique set of attributes and abilities which need to be nurtured so that they blossom. Therefore every child deserves an education that fosters academic excellence and all-round development. We are inspired by these tenets in everything that we do at Goyal Academy.\n\nAt Goyal Academy we provide an environment that inspires and motivates children and encourages them to explore limitless possibilities in their quest for knowledge. Our caring and committed teachers are our pillars of strength, and they teach our children not just with minds but with their hearts.\n\nI warmly invite you to explore Goyal Academy as we re-dedicate ourselves every day to enhance the best education for young minds.",
  oldMessage: "Dear Parents, At Goyal Academy, we believe education is not just about marks — it's about building confidence, character, and a successful future. Choose quality over shortcuts. Build strong concepts, not just exam preparation. The right teacher can change a student's direction. Consistent guidance creates lifelong confidence. Invest in learning today for a brighter tomorrow. Every child deserves the right environment to grow. Education is the best investment that never loses its value. Thank you for trusting Goyal Academy with your child's future.",
  philosophy: "The core purpose of education is to provide children with a learning environment which brings out the best in them. Every child possesses a unique set of attributes and abilities which need to be nurtured so they blossom. At Goyal Academy we provide an environment that inspires and motivates children to explore limitless possibilities in their quest for knowledge. Our caring and committed teachers are our pillars of strength — they teach not just with minds, but with their hearts.",
  testimonial: "Thanks for acknowledging our efforts from parents — Student Tanishk.",
  testimonialNote: "Because a Teacher doesn't just do a job — they shape many lives.",
};

export const FOUNDER = {
  name: "Sunny Goyal",
  title: "Founder of Goyal Academy",
  line: "Engineer | Entrepreneur | Educationist",
  lines: ["Founder of Goyal Academy", "MPPSC - 2019", "Civil Service Aspirant", "Engineer | Entrepreneur | Educationist"],
  badges: ["MPPSC 2019 — Prelims & Mains Cleared", "2019 Interview Aspirant", "B.Tech Mechanical, NIT Karnataka", "XII — 91% (PCM)", "X — CGPA 9.04 / 10", "Ex-Assistant Manager, Maruti Suzuki India Ltd"],
  bio: "A civil-service aspirant who cleared MPPSC 2019 Prelims & Mains, a Mechanical Engineer from NIT Karnataka, and a former Assistant Manager at Maruti Suzuki India Ltd — Sunny Sir brings the discipline of engineering and the rigour of civil-services preparation into every classroom at Goyal Academy.",
};

export const MILESTONES = [
  { year: "The Beginning", title: "Campus 1 opens at Janki Nagar", desc: "A single room, a small batch, and one belief — concepts first, marks follow." },
  { year: "Growing", title: "Campus 2 — Junior Play School", desc: "The youngest Goyal Academy learners get a campus of their own at 72 Janki Nagar." },
  { year: "2026", title: "Campus 3 — Shivmoti, Navlakha", desc: "Our newest campus at B.J. Vihar Colony — three campuses, one family." },
];

export const STATS = [
  { value: "15:1", label: "Student–Faculty Ratio" },
  { value: "3", label: "Campuses in Indore", count: true },
  { value: "30", suffix: "+", label: "Class 10th & 12th Toppers (2025)", count: true },
  { value: "Small", label: "Batch Sizes — Always" },
];
