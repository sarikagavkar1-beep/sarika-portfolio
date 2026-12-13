import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const supabase = supabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

export type Profile = {
  id: string;
  full_name: string;
  hero_heading: string;
  subtitle: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  phone_visible: boolean;
  github_url: string;
  linkedin_url: string;
  resume_url: string;
  avatar_url: string;
  availability: string;
  current_learning: string;
  is_published: boolean;
};

export type ContentTable =
  | "projects"
  | "skills"
  | "education"
  | "certifications"
  | "experience"
  | "achievements"
  | "gallery_images";

export type PortfolioRecord = {
  id: string;
  title: string;
  data: Record<string, unknown>;
  sort_order: number;
  is_published: boolean;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
};

export type PortfolioData = {
  profile: Profile;
  settings: SiteSettings;
  projects: PortfolioRecord[];
  skills: PortfolioRecord[];
  education: PortfolioRecord[];
  certifications: PortfolioRecord[];
  experience: PortfolioRecord[];
  achievements: PortfolioRecord[];
  gallery_images: PortfolioRecord[];
  connected: boolean;
};

export type SiteSettings = {
  site_title: string;
  site_description: string;
  footer_text: string;
};

export const PROFILE_ID = "00000000-0000-0000-0000-000000000001";
export const SETTINGS_ID = "00000000-0000-0000-0000-000000000002";
export const defaultSettings: SiteSettings = {
  site_title: "Sarika Gavkar — Portfolio",
  site_description: "Sarika Gavkar is an Information Technology student and aspiring software engineer in Mumbai, India.",
  footer_text: "Made with curiosity in Mumbai.",
};
export const CONTENT_TABLES: ContentTable[] = [
  "projects",
  "skills",
  "education",
  "certifications",
  "experience",
  "achievements",
  "gallery_images",
];

export const defaultProfile: Profile = {
  id: PROFILE_ID,
  full_name: "Sarika Gavkar",
  hero_heading: "Curious mind.\nThoughtful code.",
  subtitle: "Aspiring Software Engineer · IT Student",
  bio: "I am a second-year Information Technology engineering student with a strong interest in software development and web technologies. I have a foundation in full stack development, working knowledge of SQL, and am currently learning Java to strengthen my programming and problem-solving skills. I enjoy building user-friendly web interfaces, exploring new technologies, and applying my knowledge to practical projects. I am continuously working to improve my technical skills and expand my understanding of software development. I am eager to learn, collaborate with others, and gain hands-on experience through projects and internship opportunities as I work toward becoming a skilled software engineer.",
  location: "Mumbai, Maharashtra, India",
  email: "sarikagavkar1@gmail.com",
  phone: "",
  phone_visible: false,
  github_url: "https://github.com/sarikagavkar1-beep",
  linkedin_url: "https://www.linkedin.com/in/sarika-gavkar-a15427440/",
  resume_url: "",
  avatar_url: "",
  availability: "Open to learning opportunities",
  current_learning: "Java · Problem solving",
  is_published: true,
};

export const initialPortfolio: PortfolioData = {
  profile: defaultProfile,
  settings: defaultSettings,
  connected: false,
  projects: [
    {
      id: "farm2home-preview",
      title: "Farm2Home",
      data: {
        description:
          "A platform designed to connect farmers directly with customers, allowing farmers to showcase and sell their agricultural products through an online platform.",
        category: "Web platform",
        technologies: [],
        live_url: "https://farm2home-2-0-3g9q.vercel.app/",
        github_url: "",
        status: "Live",
        thumbnail_url: "",
      },
      sort_order: 1,
      is_published: true,
      is_featured: true,
    },
  ],
  skills: [
    ...["HTML", "CSS", "JavaScript", "Responsive Web Design"].map((title, index) => ({
      id: `frontend-${index}`,
      title,
      data: { category: "Frontend Development", currently_learning: false },
      sort_order: index + 1,
      is_published: true,
      is_featured: false,
    })),
    ...["SQL", "Database Design"].map((title, index) => ({
      id: `database-${index}`,
      title,
      data: { category: "Database", currently_learning: false },
      sort_order: index + 10,
      is_published: true,
      is_featured: false,
    })),
    ...["C", "C++", "Java"].map((title, index) => ({
      id: `programming-${index}`,
      title,
      data: {
        category: "Programming Languages",
        currently_learning: title === "Java",
      },
      sort_order: index + 20,
      is_published: true,
      is_featured: false,
    })),
    ...["VS Code", "Git", "GitHub"].map((title, index) => ({
      id: `tools-${index}`,
      title,
      data: { category: "Tools & Technologies", currently_learning: false },
      sort_order: index + 30,
      is_published: true,
      is_featured: false,
    })),
    ...["Figma", "UI/UX Design"].map((title, index) => ({
      id: `design-${index}`,
      title,
      data: { category: "Design", currently_learning: false },
      sort_order: index + 40,
      is_published: true,
      is_featured: false,
    })),
  ],
  education: [
    {
      id: "education-preview",
      title: "Bachelor of Technology",
      data: {
        branch: "Information Technology",
        college: "Shree L.R. Tiwari College of Engineering, Mira Road",
        duration: "June 2025 – June 2029",
        current_status: "Second Year",
      },
      sort_order: 1,
      is_published: true,
      is_featured: false,
    },
  ],
  certifications: [
    {
      id: "cert-1",
      title: "Modern Full Stack Developer",
      data: { issuer: "Edquest, Surfboard", issued_at: "October 2026" },
      sort_order: 1,
      is_published: true,
      is_featured: false,
    },
    {
      id: "cert-2",
      title: "Gen AI Powered Data Analytics Job Simulation",
      data: { issuer: "Forage, Tata", issued_at: "October 2026" },
      sort_order: 2,
      is_published: true,
      is_featured: false,
    },
    {
      id: "cert-3",
      title: "Programming Fundamentals Using Python",
      data: { issuer: "Infosys Springboard", issued_at: "August 2026" },
      sort_order: 3,
      is_published: true,
      is_featured: false,
    },
  ],
  experience: [],
  achievements: [],
  gallery_images: [],
};

export async function loadPortfolio(): Promise<PortfolioData> {
  if (!supabase) return initialPortfolio;

  const [profileResult, settingsResult, phoneResult, ...sectionResults] = await Promise.all([
    supabase.from("profiles").select("*").eq("is_published", true).maybeSingle(),
    supabase.from("website_settings").select("site_title,site_description,footer_text").eq("id", SETTINGS_ID).maybeSingle(),
    supabase.rpc("get_public_profile_phone"),
    ...CONTENT_TABLES.map((table) =>
      supabase!
        .from(table)
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
    ),
  ]);

  const results = [profileResult, settingsResult, phoneResult, ...sectionResults];
  if (results.some((result) => result.error)) {
    throw new Error("Could not load published portfolio content from Supabase.");
  }
  const profile = profileResult.data
    ? ({ ...defaultProfile, ...profileResult.data, phone: phoneResult.data ?? "", phone_visible: Boolean(phoneResult.data) } as Profile)
    : { ...defaultProfile, phone: phoneResult.data ?? "", phone_visible: Boolean(phoneResult.data) };
  const settings = { ...defaultSettings, ...(settingsResult.data ?? {}) };
  const sections = Object.fromEntries(
    CONTENT_TABLES.map((table, index) => [table, (sectionResults[index].data ?? []) as PortfolioRecord[]]),
  ) as Pick<PortfolioData, ContentTable>;

  return { profile, settings, ...sections, connected: true };
}

export const collectionLabels: Record<ContentTable, string> = {
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  certifications: "Certifications",
  experience: "Experience",
  achievements: "Achievements",
  gallery_images: "Gallery",
};

export type FieldDefinition = {
  key: string;
  label: string;
  multiline?: boolean;
  placeholder?: string;
};

export const collectionFields: Record<ContentTable, FieldDefinition[]> = {
  projects: [
    { key: "description", label: "Description", multiline: true },
    { key: "category", label: "Category", placeholder: "Web platform" },
    { key: "technologies", label: "Technologies (comma-separated)", placeholder: "React, SQL" },
    { key: "live_url", label: "Live demo URL" },
    { key: "github_url", label: "GitHub URL" },
    { key: "status", label: "Status", placeholder: "In progress, Live" },
    { key: "thumbnail_url", label: "Thumbnail image URL" },
  ],
  skills: [
    { key: "category", label: "Category", placeholder: "Frontend Development" },
    { key: "currently_learning", label: "Learning status (yes/no)", placeholder: "yes or no" },
    { key: "icon", label: "Icon name (optional)" },
  ],
  education: [
    { key: "branch", label: "Branch / field" },
    { key: "college", label: "Institution" },
    { key: "duration", label: "Duration" },
    { key: "current_status", label: "Current status" },
    { key: "description", label: "Notes", multiline: true },
  ],
  certifications: [
    { key: "issuer", label: "Issuing organization" },
    { key: "issued_at", label: "Issue date" },
    { key: "credential_url", label: "Credential URL" },
    { key: "image_url", label: "Certificate image URL" },
  ],
  experience: [
    { key: "kind", label: "Type", placeholder: "Internship, workshop, hackathon…" },
    { key: "organization", label: "Organization" },
    { key: "date", label: "Date / duration" },
    { key: "description", label: "Description", multiline: true },
  ],
  achievements: [
    { key: "organization", label: "Organization" },
    { key: "date", label: "Date" },
    { key: "description", label: "Description", multiline: true },
    { key: "url", label: "Related URL" },
  ],
  gallery_images: [
    { key: "image_url", label: "Image URL" },
    { key: "category", label: "Category" },
    { key: "description", label: "Caption / description", multiline: true },
    { key: "placement", label: "Display location", placeholder: "Gallery, About, Hero" },
  ],
};
