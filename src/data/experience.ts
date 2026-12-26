interface Job {
    company: string;
    role: string;
    start: number;
    // Empty while it is a current job
    end?: number;
}

export const experience: Job[] = [
    {
        company: "OpenBox",
        role: "Web Developer",
        start: 2025,
    },
    {
        company: "Súbito",
        role: "Web Developer",
        start: 2025,
    },
    {
        company: "Efinti Holdings",
        role: "Main Developer Frontend",
        start: 2025,
        end: 2026,
    },
    {
        company: "Core Soft",
        role: "Frontend Developer",
        start: 2024,
        end: 2025,
    },
    {
        company: "Core Soft",
        role: "Junior Developer",
        start: 2023,
        end: 2024,
    }
];
