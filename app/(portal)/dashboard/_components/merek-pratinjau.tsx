import { Merek, MEREK_BAWAAN } from '@/lib/merek/inti';

const hexAman = (nilai: string, bawaan: string) => (/^#[0-9a-f]{6}$/i.test(nilai ?? '') ? nilai : bawaan);

function KartuMini({ aksen, lebar }: { aksen: string; lebar: string }) {
  return (
    <div className="rounded-lg p-1.5 space-y-1" style={{ width: lebar,
      background: `linear-gradient(180deg, color-mix(in srgb, ${aksen} 8%, #fff), #fff 60%)`,
      boxShadow: `0 0 0 1px color-mix(in srgb, ${aksen} 22%, #e5e7eb)` }}>
      <div className="h-1 w-6 rounded-full" style={{ background: `color-mix(in srgb, ${aksen} 55%, #94a3b8)` }} />
      <div className="h-2 w-4 rounded-sm bg-slate-700" />
      <div className="h-1 rounded-full" style={{ background: `color-mix(in srgb, ${aksen} 16%, #fff)` }}>
        <div className="h-1 w-3/5 rounded-full" style={{ background: aksen }} />
      </div>
    </div>
  );
}

export function PratinjauGlass({ form }: { form: Merek }) {
  const aksen = hexAman(form.warnaKartuGlass, MEREK_BAWAAN.warnaKartuGlass);
  const tema = hexAman(form.warnaTema, MEREK_BAWAAN.warnaTema);
  const bergambar = form.latarDasbor === 'gambar' && form.gambarLatarDasbor;
  return (
    <div aria-hidden="true" className="rounded-xl overflow-hidden border border-slate-200 h-32 p-2 flex flex-col gap-1.5 bg-cover bg-center"
      style={bergambar ? { backgroundImage: `url(${form.gambarLatarDasbor})` } : { background: 'linear-gradient(180deg, #efeae3, #e8e1d8)' }}>
      <div className="h-3 rounded-md bg-white/95" />
      <div className="flex-1 flex gap-1.5 min-h-0">
        <div className="w-10 rounded-lg bg-white/95 p-1 space-y-1">
          <div className="h-1.5 rounded-full" style={{ background: tema }} />
          <div className="h-1.5 rounded-full bg-slate-200" />
          <div className="h-1.5 rounded-full bg-slate-200" />
        </div>
        <div className="flex-1 rounded-lg p-1.5 flex gap-1.5 flex-wrap content-start" style={{ background: 'rgba(248,246,242,.72)' }}>
          <KartuMini aksen={aksen} lebar="31%" /><KartuMini aksen={aksen} lebar="31%" /><KartuMini aksen={aksen} lebar="31%" />
        </div>
      </div>
    </div>
  );
}

export function PratinjauMatte({ form }: { form: Merek }) {
  const aksen = hexAman(form.warnaMatte, MEREK_BAWAAN.warnaMatte);
  const dasar = hexAman(form.warnaBingkaiMatte, MEREK_BAWAAN.warnaBingkaiMatte);
  const atas = `color-mix(in srgb, ${aksen} 22%, ${dasar})`;
  const bawah = `color-mix(in srgb, ${dasar} 62%, #000)`;
  const bergambar = form.latarMatte === 'gambar' && form.gambarLatarMatte;
  const lapisan = `linear-gradient(165deg, color-mix(in srgb, ${atas} 84%, transparent), color-mix(in srgb, ${bawah} 92%, transparent))`;
  return (
    <div aria-hidden="true" className="rounded-xl overflow-hidden border border-slate-200 h-32 p-2 flex flex-col gap-1.5"
      style={{ background: bergambar ? `${lapisan}, url(${form.gambarLatarMatte}) center / cover no-repeat` : `linear-gradient(165deg, ${atas}, ${bawah})`, backgroundColor: bawah }}>
      <div className="h-3 flex items-center gap-1"><div className="h-2 w-12 rounded-full bg-white/80" /><div className="ml-auto h-2.5 w-10 rounded-full bg-white/95" /></div>
      <div className="flex-1 flex gap-1.5 min-h-0">
        <div className="w-10 p-0.5 space-y-1">
          <div className="h-1.5 rounded-full bg-white/40" />
          <div className="h-1.5 rounded-full bg-white/15" />
          <div className="h-1.5 rounded-full bg-white/15" />
        </div>
        <div className="flex-1 rounded-lg p-1.5 flex gap-1.5 flex-wrap content-start" style={{ background: '#f7f9fd' }}>
          <KartuMini aksen={aksen} lebar="31%" /><KartuMini aksen={aksen} lebar="31%" /><KartuMini aksen={aksen} lebar="31%" />
        </div>
      </div>
    </div>
  );
}
