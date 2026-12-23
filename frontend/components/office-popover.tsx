import Image from "next/image";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { socialLinks } from "@/lib/social-links";
import { langUtilities } from "@/lib/lang-utilities";
import styles from "./office-life.module.css";

export function OfficePopover({ id, title, children, aboveTrigger = false }: { id: string; title: string; children: ReactNode; aboveTrigger?: boolean }) {
  return (
    <div id={id} role="dialog" popover="auto" aria-label={title} className={`${styles.bubble} ${styles.shortcuts} ${aboveTrigger ? styles.aboveTrigger : ""}`}>
      <div className="col-span-2 flex items-center justify-between pl-1">
        <h2 className="text-base font-bold">{title}</h2>
        <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="닫기" className="cursor-pointer rounded p-2 hover:bg-black/10">
          <X size={18} />
        </button>
      </div>
      {children}
    </div>
  );
}

export function LangUtilities() {
  return (
    <>
      <button type="button" popoverTarget="lang-utilities" aria-haspopup="dialog"
        aria-label="LangBrain? 랭 유틸리티" title="랭 유틸리티"
        className="absolute left-1/2 top-[51%] h-[13%] w-[13%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-lg hover:bg-amber-50/15 focus-visible:outline-2 focus-visible:outline-emerald-800" />
      <OfficePopover id="lang-utilities" title="랭 유틸리티">
        <nav aria-label="랭 유틸리티" className="col-span-2 grid grid-flow-col grid-rows-3 gap-x-3 gap-y-1 border-t border-dashed border-[#d5c5a4] pt-2">
          {langUtilities.map(([name, href, icon]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="rounded">
              <Image src={`/images/랭패밀리-아이콘/${icon}`} width={33} height={33} alt="" unoptimized className={styles.utilityIcon} />
              {name}
            </a>
          ))}
        </nav>
      </OfficePopover>
    </>
  );
}

export function SocialShortcuts() {
  return (
    <OfficePopover id="office-social" title="SNS 바로가기" aboveTrigger>
      <nav aria-label="SNS 바로가기" className="col-span-2 grid grid-cols-2 gap-1 border-t border-dashed border-[#d5c5a4] pt-2">
        {socialLinks.map(([name, href, Icon]) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="rounded">
            {typeof Icon === "string" ? (
              <Image src={`/footer/${Icon}`} width={20} height={20} alt="" unoptimized />
            ) : (
              <Icon size={20} aria-hidden />
            )}
            {name}
          </a>
        ))}
      </nav>
    </OfficePopover>
  );
}
