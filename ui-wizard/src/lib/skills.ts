import { configuration } from "./configuration";

/** The skills a page may link to, by folder name: those the configuration names as the link of a step. */
export const SKILLS: string[] = [...new Set(Object.values(configuration.steps).flatMap((step) => (step.skillLink ? [step.skillLink] : [])))];
