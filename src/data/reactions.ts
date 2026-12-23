export type Kind = "置换" | "复分解";

export type Rxn = {
  id: string;
  kind: Kind;
  title: string;
  molecular: string;
  ionic: string;
  traps: [string, string, string];
  tip: string;
};

/** 清单里的反应。化学方程式已配平；原讲义「NaSO₄」按 Na₂SO₄ 改正。 */
export const REACTIONS: Rxn[] = [
  {
    id: "fe-hcl",
    kind: "置换",
    title: "铁和稀盐酸",
    molecular: "Fe + 2HCl = FeCl₂ + H₂↑",
    ionic: "Fe + 2H⁺ = Fe²⁺ + H₂↑",
    traps: [
      "Fe + 2H⁺ = Fe³⁺ + H₂↑",
      "Fe + 2H⁺ + 2Cl⁻ = Fe²⁺ + 2Cl⁻ + H₂↑",
      "Fe + 2HCl = Fe²⁺ + H₂↑",
    ],
    tip: "Cl⁻ 两边都在，删掉。铁被氧化成 Fe²⁺，不是 Fe³⁺。",
  },
  {
    id: "mg-h2so4",
    kind: "置换",
    title: "镁和稀硫酸",
    molecular: "Mg + H₂SO₄ = MgSO₄ + H₂↑",
    ionic: "Mg + 2H⁺ = Mg²⁺ + H₂↑",
    traps: [
      "Mg + H⁺ = Mg²⁺ + H₂↑",
      "Mg + 2H⁺ + SO₄²⁻ = Mg²⁺ + SO₄²⁻ + H₂↑",
      "Mg + 2H⁺ = Mg⁺ + H₂↑",
    ],
    tip: "硫酸根是旁观离子。氢离子和镁要配平，不能写成一个 H⁺。",
  },
  {
    id: "al-hcl",
    kind: "置换",
    title: "铝和稀盐酸",
    molecular: "2Al + 6HCl = 2AlCl₃ + 3H₂↑",
    ionic: "2Al + 6H⁺ = 2Al³⁺ + 3H₂↑",
    traps: [
      "Al + 6H⁺ = Al³⁺ + 3H₂↑",
      "2Al + 6H⁺ = 2Al³⁺ + H₂↑",
      "2Al + 6H⁺ + 6Cl⁻ = 2Al³⁺ + 6Cl⁻ + 3H₂↑",
    ],
    tip: "铝失 3 个电子，氢气系数是 3。氯离子不参加反应。",
  },
  {
    id: "zn-hcl",
    kind: "置换",
    title: "锌和稀盐酸",
    molecular: "Zn + 2HCl = ZnCl₂ + H₂↑",
    ionic: "Zn + 2H⁺ = Zn²⁺ + H₂↑",
    traps: [
      "Zn + 2H⁺ = Zn⁺ + H₂↑",
      "Zn + H⁺ = Zn²⁺ + H₂↑",
      "Zn + 2HCl = Zn²⁺ + H₂↑",
    ],
    tip: "锌变成 Zn²⁺，两个氢离子才能配平。",
  },
  {
    id: "fe-cuso4",
    kind: "置换",
    title: "铁和硫酸铜溶液",
    molecular: "Fe + CuSO₄ = FeSO₄ + Cu",
    ionic: "Fe + Cu²⁺ = Fe²⁺ + Cu",
    traps: [
      "Fe + Cu²⁺ = Fe³⁺ + Cu",
      "Fe + Cu²⁺ + SO₄²⁻ = Fe²⁺ + SO₄²⁻ + Cu",
      "Fe²⁺ + Cu = Fe + Cu²⁺",
    ],
    tip: "铁置换铜，产物是亚铁离子。硫酸根旁观。",
  },
  {
    id: "cu-agno3",
    kind: "置换",
    title: "铜和硝酸银溶液",
    molecular: "Cu + 2AgNO₃ = Cu(NO₃)₂ + 2Ag",
    ionic: "Cu + 2Ag⁺ = Cu²⁺ + 2Ag",
    traps: [
      "Cu + Ag⁺ = Cu²⁺ + Ag",
      "Cu + 2Ag⁺ + 2NO₃⁻ = Cu²⁺ + 2NO₃⁻ + 2Ag",
      "Cu + 2Ag⁺ = Cu⁺ + 2Ag",
    ],
    tip: "一个铜离子换两个银离子，硝酸根删掉。",
  },
  {
    id: "zn-feso4",
    kind: "置换",
    title: "锌和硫酸亚铁溶液",
    molecular: "Zn + FeSO₄ = ZnSO₄ + Fe",
    ionic: "Zn + Fe²⁺ = Zn²⁺ + Fe",
    traps: [
      "Zn + Fe²⁺ = Zn⁺ + Fe",
      "Zn + Fe³⁺ = Zn²⁺ + Fe",
      "Zn + Fe²⁺ + SO₄²⁻ = Zn²⁺ + SO₄²⁻ + Fe",
    ],
    tip: "硫酸亚铁提供的是 Fe²⁺，不是 Fe³⁺。",
  },
  {
    id: "na-h2o",
    kind: "置换",
    title: "钠和水",
    molecular: "2Na + 2H₂O = 2NaOH + H₂↑",
    ionic: "2Na + 2H₂O = 2Na⁺ + 2OH⁻ + H₂↑",
    traps: [
      "2Na + 2H⁺ = 2Na⁺ + H₂↑",
      "Na + H₂O = Na⁺ + OH⁻ + H₂↑",
      "2Na + 2H₂O = 2NaOH + H₂↑",
    ],
    tip: "水是弱电解质，保留化学式。氢氧化钠要拆开。",
  },
  {
    id: "fe2o3-hcl",
    kind: "复分解",
    title: "氧化铁和稀盐酸",
    molecular: "Fe₂O₃ + 6HCl = 2FeCl₃ + 3H₂O",
    ionic: "Fe₂O₃ + 6H⁺ = 2Fe³⁺ + 3H₂O",
    traps: [
      "Fe₂O₃ + 6H⁺ = 2Fe²⁺ + 3H₂O",
      "2Fe³⁺ + 3O²⁻ + 6H⁺ = 2Fe³⁺ + 3H₂O",
      "Fe₂O₃ + 6H⁺ + 6Cl⁻ = 2Fe³⁺ + 6Cl⁻ + 3H₂O",
    ],
    tip: "氧化物不拆。氧化铁里的铁是 +3 价。",
  },
  {
    id: "cuo-h2so4",
    kind: "复分解",
    title: "氧化铜和稀硫酸",
    molecular: "CuO + H₂SO₄ = CuSO₄ + H₂O",
    ionic: "CuO + 2H⁺ = Cu²⁺ + H₂O",
    traps: [
      "CuO + H⁺ = Cu²⁺ + H₂O",
      "CuO + 2H⁺ = Cu⁺ + H₂O",
      "Cu²⁺ + O²⁻ + 2H⁺ = Cu²⁺ + H₂O",
    ],
    tip: "氧化铜不拆成离子。两个氢离子对一个氧。",
  },
  {
    id: "fe2o3-h2so4",
    kind: "复分解",
    title: "氧化铁和稀硫酸",
    molecular: "Fe₂O₃ + 3H₂SO₄ = Fe₂(SO₄)₃ + 3H₂O",
    ionic: "Fe₂O₃ + 6H⁺ = 2Fe³⁺ + 3H₂O",
    traps: [
      "Fe₂O₃ + 3H⁺ = 2Fe³⁺ + 3H₂O",
      "Fe₂O₃ + 6H⁺ = 2Fe²⁺ + 3H₂O",
      "Fe₂O₃ + 6H⁺ + 3SO₄²⁻ = 2Fe³⁺ + 3SO₄²⁻ + 3H₂O",
    ],
    tip: "和盐酸那条离子方程式相同，硫酸根是旁观离子。",
  },
  {
    id: "co2-naoh",
    kind: "复分解",
    title: "二氧化碳和氢氧化钠",
    molecular: "CO₂ + 2NaOH = Na₂CO₃ + H₂O",
    ionic: "CO₂ + 2OH⁻ = CO₃²⁻ + H₂O",
    traps: [
      "CO₂ + OH⁻ = HCO₃⁻",
      "CO₂ + 2OH⁻ = CO₃²⁻ + 2H₂O",
      "CO₂ + 2Na⁺ + 2OH⁻ = 2Na⁺ + CO₃²⁻ + H₂O",
    ],
    tip: "按这个系数，二氧化碳少量，生成 CO₃²⁻，不是 HCO₃⁻。",
  },
  {
    id: "co2-caoh2",
    kind: "复分解",
    title: "二氧化碳和石灰水",
    molecular: "CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O",
    ionic: "CO₂ + Ca²⁺ + 2OH⁻ = CaCO₃↓ + H₂O",
    traps: [
      "CO₂ + 2OH⁻ = CO₃²⁻ + H₂O",
      "CO₂ + Ca²⁺ + 2OH⁻ = Ca²⁺ + CO₃²⁻ + H₂O",
      "CO₂ + OH⁻ = HCO₃⁻",
    ],
    tip: "石灰水要拆开。碳酸钙是沉淀，不能拆成离子。",
  },
  {
    id: "hcl-naoh",
    kind: "复分解",
    title: "盐酸和氢氧化钠",
    molecular: "HCl + NaOH = NaCl + H₂O",
    ionic: "H⁺ + OH⁻ = H₂O",
    traps: [
      "H⁺ + Cl⁻ + Na⁺ + OH⁻ = Na⁺ + Cl⁻ + H₂O",
      "HCl + NaOH = Na⁺ + Cl⁻ + H₂O",
      "H⁺ + OH⁻ = H⁺ + OH⁻",
    ],
    tip: "钠离子和氯离子都是旁观离子，只剩中和。",
  },
  {
    id: "h2so4-baoh2",
    kind: "复分解",
    title: "硫酸和氢氧化钡",
    molecular: "H₂SO₄ + Ba(OH)₂ = BaSO₄↓ + 2H₂O",
    ionic: "2H⁺ + SO₄²⁻ + Ba²⁺ + 2OH⁻ = BaSO₄↓ + 2H₂O",
    traps: [
      "H⁺ + OH⁻ = H₂O",
      "Ba²⁺ + SO₄²⁻ = BaSO₄↓",
      "2H⁺ + SO₄²⁻ + Ba²⁺ + 2OH⁻ = Ba²⁺ + SO₄²⁻ + 2H₂O",
    ],
    tip: "中和和沉淀同时发生，四种离子都要写上。",
  },
  {
    id: "cuoh2-hcl",
    kind: "复分解",
    title: "氢氧化铜和盐酸",
    molecular: "Cu(OH)₂ + 2HCl = CuCl₂ + 2H₂O",
    ionic: "Cu(OH)₂ + 2H⁺ = Cu²⁺ + 2H₂O",
    traps: [
      "Cu²⁺ + 2OH⁻ + 2H⁺ = Cu²⁺ + 2H₂O",
      "Cu(OH)₂ + H⁺ = Cu²⁺ + H₂O",
      "Cu(OH)₂ + 2H⁺ + 2Cl⁻ = Cu²⁺ + 2Cl⁻ + 2H₂O",
    ],
    tip: "氢氧化铜难溶，不拆。氯离子旁观。",
  },
  {
    id: "mgoh2-h2so4",
    kind: "复分解",
    title: "氢氧化镁和硫酸",
    molecular: "Mg(OH)₂ + H₂SO₄ = MgSO₄ + 2H₂O",
    ionic: "Mg(OH)₂ + 2H⁺ = Mg²⁺ + 2H₂O",
    traps: [
      "Mg²⁺ + 2OH⁻ + 2H⁺ = Mg²⁺ + 2H₂O",
      "Mg(OH)₂ + 2H⁺ + SO₄²⁻ = Mg²⁺ + SO₄²⁻ + 2H₂O",
      "Mg(OH)₂ + H⁺ = Mg²⁺ + H₂O",
    ],
    tip: "氢氧化镁不拆。硫酸提供两个氢离子，硫酸根删掉。",
  },
  {
    id: "hcl-caco3",
    kind: "复分解",
    title: "盐酸和碳酸钙",
    molecular: "2HCl + CaCO₃ = CaCl₂ + H₂O + CO₂↑",
    ionic: "CaCO₃ + 2H⁺ = Ca²⁺ + H₂O + CO₂↑",
    traps: [
      "CO₃²⁻ + 2H⁺ = H₂O + CO₂↑",
      "CaCO₃ + 2H⁺ = Ca²⁺ + H₂CO₃",
      "CaCO₃ + H⁺ = Ca²⁺ + HCO₃⁻",
    ],
    tip: "碳酸钙是沉淀，不拆成碳酸根。气体要标出来。",
  },
  {
    id: "h2so4-na2co3",
    kind: "复分解",
    title: "硫酸和碳酸钠",
    molecular: "H₂SO₄ + Na₂CO₃ = Na₂SO₄ + H₂O + CO₂↑",
    ionic: "2H⁺ + CO₃²⁻ = H₂O + CO₂↑",
    traps: [
      "H⁺ + CO₃²⁻ = HCO₃⁻",
      "2H⁺ + CO₃²⁻ = H₂CO₃",
      "2H⁺ + Na₂CO₃ = 2Na⁺ + H₂O + CO₂↑",
    ],
    tip: "碳酸钠可溶，拆成 CO₃²⁻。钠离子和硫酸根旁观。",
  },
  {
    id: "hcl-nahco3",
    kind: "复分解",
    title: "盐酸和碳酸氢钠",
    molecular: "HCl + NaHCO₃ = NaCl + H₂O + CO₂↑",
    ionic: "H⁺ + HCO₃⁻ = H₂O + CO₂↑",
    traps: [
      "2H⁺ + CO₃²⁻ = H₂O + CO₂↑",
      "H⁺ + HCO₃⁻ = H₂CO₃",
      "H⁺ + Na⁺ + HCO₃⁻ = Na⁺ + H₂O + CO₂↑",
    ],
    tip: "碳酸氢根来自可溶盐，写成 HCO₃⁻，不要改成 CO₃²⁻。",
  },
  {
    id: "ch3cooh-naoh",
    kind: "复分解",
    title: "醋酸和氢氧化钠",
    molecular: "CH₃COOH + NaOH = CH₃COONa + H₂O",
    ionic: "CH₃COOH + OH⁻ = CH₃COO⁻ + H₂O",
    traps: [
      "H⁺ + OH⁻ = H₂O",
      "CH₃COO⁻ + H⁺ + OH⁻ = CH₃COO⁻ + H₂O",
      "CH₃COOH + Na⁺ + OH⁻ = Na⁺ + CH₃COO⁻ + H₂O",
    ],
    tip: "醋酸是弱酸，保留分子式，不能写成 H⁺。",
  },
];
