import Image from "next/image";
import { langFolder } from "@/lib/langfolder";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { FeatureUpload } from "@/components/feature-upload";

export default function FeaturePage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <DetailBreadcrumb title={langFolder.uploadLabel} />
      <section
        aria-labelledby="feature-title"
        className="min-h-(--content-min-height) rounded-2xl border border-border bg-card p-4 text-foreground sm:p-5"
      >
        <header className="border-b border-border pb-4">
          <h1 id="feature-title" className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <Image src={langFolder.icon} width={40} height={40} alt="" unoptimized />
            {langFolder.uploadLabel}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">피처 엔지니어링에 사용할 CSV 또는 엑셀(.xlsx) 파일을 올려 주세요.</p>
        </header>
        <FeatureUpload />
      </section>
    </main>
  );
}
