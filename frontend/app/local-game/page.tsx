import { LocalGameBuilder } from "@/components/LocalGameBuilder";

export default function LocalGamePage() {
  return (
    <main className="bg-slate-50">
      <section className="section-shell page-band">
        <div className="mx-auto mb-8 max-w-4xl text-center">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-green">
            AI local game
          </p>
          <h1 className="mt-3 text-balance text-[2.7rem] font-extrabold leading-tight text-slate-950 sm:text-[4.5rem]">
            Biến nơi bé sống thành bài học an toàn.
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-lg font-semibold leading-relaxed text-slate-600">
            Chọn một địa điểm thật, hệ thống sẽ tạo bối cảnh góc nhìn, nhân vật, motion và câu hỏi để bé học từ chính môi trường quen thuộc.
          </p>
        </div>

        <LocalGameBuilder />
      </section>
    </main>
  );
}
