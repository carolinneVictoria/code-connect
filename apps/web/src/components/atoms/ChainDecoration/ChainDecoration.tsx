// Elo de corrente decorativo do fundo (Figma "a"): duas metades em uma caixa 407x486.
type ChainDecorationProps = {
  variant: 'a' | 'b'
  className?: string
}

export function ChainDecoration({ variant, className = '' }: ChainDecorationProps) {
  return (
    <div aria-hidden="true" className={`pointer-events-none h-[486px] w-[407px] overflow-clip opacity-30 ${className}`}>
      <div className="relative size-full">
        <img
          src={`/decorations/chain-${variant}-lower.svg`}
          alt=""
          className="absolute inset-[25.85%_44.09%_0_0] size-auto max-w-none"
        />
        <img
          src={`/decorations/chain-${variant}-upper.svg`}
          alt=""
          className="absolute inset-[0_0.02%_25.85%_44.09%] size-auto max-w-none"
        />
      </div>
    </div>
  )
}
