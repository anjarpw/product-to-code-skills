import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Markdown } from "@/components/markdown/Markdown";
import { isLocallyHosted } from "@/lib/only-local";
import { readSkill } from "@/lib/read-skill";
import styles from "../skill.module.css";

async function SkillText({ params }: { params: Promise<{ skill: string }> }) {
  const { skill } = await params;
  if (!(await isLocallyHosted())) notFound();
  const text = await readSkill(skill);
  if (text === null) notFound();

  return (
    <>
      <p className={styles.path}>.claude/skills/{skill}/SKILL.md</p>
      <Markdown text={text} />
    </>
  );
}

/** A skill's SKILL.md, formatted. Links to it open this page in a new browser tab. */
export default function SkillPage({ params }: { params: Promise<{ skill: string }> }) {
  return (
    <main className={styles.page}>
      <Suspense fallback={<p>Opening...</p>}>
        <SkillText params={params} />
      </Suspense>
    </main>
  );
}
