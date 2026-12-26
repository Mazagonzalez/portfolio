import { getCollection, type CollectionEntry } from "astro:content";

export async function getProjects() {
    const projects = await getCollection("projects");

    return projects.sort((a, b) => a.data.order - b.data.order);
}

// Without a text there is no page: the project only appears in /projects, linked to its site
export const hasCaseStudy = (project: CollectionEntry<"projects">) => Boolean(project.body?.trim());

export const getCaseStudies = async () => (await getProjects()).filter(hasCaseStudy);

// getStaticPaths of /projects/<slug>, shared with /es/projects/<slug>
export async function getProjectPaths() {
    const projects = await getCaseStudies();

    return projects.map((project) => ({
        params: { slug: project.id },
        props: { project },
    }));
}

// Labels for `category`, translated with __() where they are shown
export const categoryLabels = {
    landing: "Landing page",
    app: "Web app",
    platform: "Web and mobile app",
    ecommerce: "Ecommerce",
    library: "Open source library",
} as const;
