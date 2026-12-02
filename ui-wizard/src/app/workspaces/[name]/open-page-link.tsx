import Image from "next/image";
import openPage from "@/assets/icons/open-page.svg";
import styles from "./workspace.module.css";

/** An icon button that opens the same content as a page of its own, in a new browser tab. */
export function OpenPageLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={styles.openPage} aria-label="Open in a new page" title="Open in a new page">
      <Image src={openPage} alt="" width={14} height={14} />
    </a>
  );
}
