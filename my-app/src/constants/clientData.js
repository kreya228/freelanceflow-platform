const clientSeeds = [
  ["client-01", "Rahul Sharma", "rahul@stellarlabs.in", "+91 98765 43210", "Stellar Labs", "Active", 3, "Bengaluru, Karnataka", "Prefers weekly project updates."],
  ["client-02", "Priya Patel", "priya@oliveandoak.in", "+91 98765 43211", "Olive & Oak", "Active", 2, "Ahmedabad, Gujarat", "Brand refresh and online storefront."],
  ["client-03", "Amit Shah", "amit@mapleworks.in", "+91 98765 43212", "MapleWorks", "Active", 2, "Mumbai, Maharashtra", "Available for calls on weekday afternoons."],
  ["client-04", "Ananya Mehta", "ananya@northstar.studio", "+91 98765 43213", "Northstar Studio", "Active", 2, "Pune, Maharashtra", "Likes to review work in Figma."],
  ["client-05", "Arjun Desai", "arjun@pixelcraft.media", "+91 98765 43214", "PixelCraft Media", "Active", 2, "Surat, Gujarat", "Monthly design and campaign work."],
  ["client-06", "Nisha Kapoor", "nisha@bloomandco.in", "+91 98765 43215", "Bloom & Co.", "Active", 2, "Jaipur, Rajasthan", "Please share invoices with the accounts team."],
  ["client-07", "Karan Malhotra", "karan@asterdigital.in", "+91 98765 43216", "Aster Digital", "Active", 1, "New Delhi, Delhi", "New project brief expected this quarter."],
  ["client-08", "Meera Iyer", "meera@paperplane.design", "+91 98765 43217", "Paperplane Creative", "Active", 1, "Chennai, Tamil Nadu", "Prefers email for final approvals."],
  ["client-09", "Rohan Gupta", "rohan@boldlinefinance.in", "+91 98765 43218", "Boldline Finance", "Active", 2, "Gurugram, Haryana", "Finance dashboard and marketing site."],
  ["client-10", "Sana Khan", "sana@morrowcoffee.in", "+91 98765 43219", "Morrow Coffee", "Active", 2, "Hyderabad, Telangana", "Seasonal campaign assets are a priority."],
  ["client-11", "Dev Patel", "dev@finchandfield.in", "+91 98765 43220", "Finch & Field", "Active", 2, "Vadodara, Gujarat", "Coordinate deliverables with Dev directly."],
  ["client-12", "Aisha Verma", "aisha@urbanroot.in", "+91 98765 43221", "UrbanRoot", "Active", 2, "Indore, Madhya Pradesh", "Website and product photography updates."],
  ["client-13", "Kabir Joshi", "kabir@studioarc.in", "+91 98765 43222", "Studio Arc", "Active", 2, "Kochi, Kerala", "Usually responds within one business day."],
  ["client-14", "Tara Singh", "tara@merakihealth.in", "+91 98765 43223", "Meraki Health", "Active", 2, "Chandigarh, Punjab", "Healthcare content needs a final review."],
  ["client-15", "Ishaan Rao", "ishaan@brightlane.in", "+91 98765 43224", "Brightlane", "Active", 2, "Mysuru, Karnataka", "Quarterly planning call with the team."],
  ["client-16", "Diya Nair", "diya@commonthread.in", "+91 98765 43225", "Common Thread", "Active", 2, "Kozhikode, Kerala", "Social content and landing page support."],
  ["client-17", "Neil Fernandes", "neil@coastlinetravel.in", "+91 98765 43226", "Coastline Travel", "Active", 2, "Goa", "Travel site redesign is in progress."],
  ["client-18", "Pooja Shah", "pooja@littlefern.in", "+91 98765 43227", "Little Fern", "Active", 2, "Nashik, Maharashtra", "Small business site and brand collateral."],
  ["client-19", "Vikram Rao", "vikram@cedarworks.in", "+91 98765 43228", "Cedar Works", "Inactive", 0, "Bengaluru, Karnataka", "Reconnect when the next product cycle begins."],
  ["client-20", "Riya Bose", "riya@marigoldliving.in", "+91 98765 43229", "Marigold Living", "Inactive", 0, "Kolkata, West Bengal", "Previous packaging and catalog work."],
  ["client-21", "Aditya Sethi", "aditya@monogram.in", "+91 98765 43230", "Monogram", "Inactive", 0, "Noida, Uttar Pradesh", "Project wrapped up in the previous quarter."],
  ["client-22", "Leena Das", "leena@silveroak.in", "+91 98765 43231", "Silver Oak", "Inactive", 0, "Bhubaneswar, Odisha", "Keep on file for future editorial design."],
  ["client-23", "Siddharth Jain", "sid@orbitworks.in", "+91 98765 43232", "Orbit Works", "Inactive", 0, "Lucknow, Uttar Pradesh", "Paused while the company reviews its roadmap."],
  ["client-24", "Maya Thomas", "maya@littleatlas.in", "+91 98765 43233", "Little Atlas", "Inactive", 0, "Thiruvananthapuram, Kerala", "Former client; no current project."],
];

const projectTemplates = [
  { name: "Brand identity refresh", status: "In Progress" },
  { name: "E-commerce website", status: "Completed" },
  { name: "Campaign landing page", status: "Planning" },
  { name: "Product design system", status: "On Hold" },
  { name: "Marketing website", status: "In Progress" },
];

function createProjects(clientId, projectCount, seedIndex) {
  return Array.from({ length: projectCount }, (_, projectIndex) => {
    const template = projectTemplates[(seedIndex + projectIndex) % projectTemplates.length];
    const budget =
      28000 + ((seedIndex * 7450 + projectIndex * 10250) % 80000);
    const paymentRatio = {
      "In Progress": 0.6,
      Completed: 1,
      Planning: 0.25,
      "On Hold": 0.35,
    }[template.status];
    const paidAmount = Math.round((budget * paymentRatio) / 1000) * 1000;
    const month = (seedIndex + projectIndex) % 12;

    return {
      id: `${clientId}-project-${projectIndex + 1}`,
      name: template.name,
      status: template.status,
      budget,
      deadline: new Date(Date.UTC(2026, month, 15)).toISOString(),
      payments: [
        {
          id: `${clientId}-payment-${projectIndex + 1}`,
          description: `${template.name} milestone payment`,
          amount: paidAmount,
          status: "Paid",
          method: projectIndex % 2 === 0 ? "Bank transfer" : "UPI",
          date: new Date(
            Date.UTC(2026, Math.max(month - 1, 0), 8 + (projectIndex % 15)),
          ).toISOString(),
        },
      ],
    };
  });
}

export const CLIENT_STORAGE_KEY = "freelanceflow-clients-v1";

export const INITIAL_CLIENTS = clientSeeds.map(
  ([id, name, email, phone, company, status, projectCount, address, notes], index) => {
    const projects = createProjects(id, projectCount, index);

    return {
      id,
      name,
      email,
      phone,
      company,
      address,
      status,
      notes,
      createdAt: new Date(Date.UTC(2026, index % 12, 4 + (index % 20))).toISOString(),
      projects,
      payments: projects.flatMap((project) => project.payments),
    };
  },
);
