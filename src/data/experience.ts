interface Job {
    logo: string;
    company: string;
    // Without the legal suffix, for the home page
    shortName: string;
    role: string;
    period: string;
    start: number;
    // Empty while it is a current job
    end?: number;
}

export const experience: Job[] = [
    {
        logo: "/images/companies/openbox.jpg",
        company: "OpenBox",
        shortName: "OpenBox",
        role: "Web Developer",
        period: "2025 - Present",
        start: 2025,
    },
    {
        logo: "/images/companies/subito.jpg",
        company: "Súbito",
        shortName: "Súbito",
        role: "Web Developer",
        period: "2025 - Present",
        start: 2025,
    },
    {
        logo: "/images/companies/efinti.jpg",
        company: "Efinti Holldings LLC",
        shortName: "Efinti Holdings",
        role: "Main Developer Frontend",
        period: "2025 - 2026",
        start: 2025,
        end: 2026,
    },
    {
        logo: "/images/companies/coresoft.jpg",
        company: "Core Soft S.A.S",
        shortName: "Core Soft",
        role: "Frontend Developer",
        period: "2024 - 2025",
        start: 2024,
        end: 2025,
    },
    {
        logo: "/images/companies/coresoft.jpg",
        company: "Core Soft S.A.S",
        shortName: "Core Soft",
        role: "Junior Developer",
        period: "2023 - 2024",
        start: 2023,
        end: 2024,
    }
];
