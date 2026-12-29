import { INSTRUMENTOS, cn } from '@/lib/utils';

export function InstrumentSelector({value,onChange}:{value:string[];onChange:(value:string[])=>void}) {
  function toggle(instrument:string,checked:boolean) {
    onChange(checked ? [...value,instrument] : value.filter(item=>item!==instrument));
  }
  return <fieldset className="space-y-3 sm:col-span-2">
    <legend className="text-sm font-medium">Instrumentos <span aria-hidden="true" className="text-gold-600">*</span></legend>
    <p id="instrumentos-help" className="text-sm text-muted-foreground">Selecciona uno o varios instrumentos para esta partitura.</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {INSTRUMENTOS.map(instrument=><label key={instrument.value} className={cn(
        'flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition-colors hover:border-gold-400',
        value.includes(instrument.value) && 'border-gold-500 bg-gold-50 text-gold-900 dark:bg-gold-900/30 dark:text-gold-100',
      )}>
        <input type="checkbox" name="instrumentos" value={instrument.value}
          checked={value.includes(instrument.value)} aria-describedby="instrumentos-help"
          onChange={event=>toggle(instrument.value,event.target.checked)}
          className="h-4 w-4 shrink-0 accent-[#a86c2c] focus-visible:outline-gold-600" />
        <span>{instrument.label}</span>
      </label>)}
    </div>
  </fieldset>;
}
