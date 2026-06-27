const STYLE_LABELS = {
  'shoes-trainers': 'Trainers', 'shoes-sandals': 'Sandals', 'shoes-mules-clogs': 'Mules / Clogs',
  'shoes-flip-flops-slides': 'Flip-flops / Slides', 'shoes-loafers-boat-shoes': 'Loafers & Boat shoes',
  'shoes-ankle-boots-boots': 'Ankle boots / Boots', 'shoes-skate-shoes': 'Skate shoes',
  'shoes-flat-shoes': 'Flat shoes', 'shoes-roller-shoes': 'Roller shoes',
  'shoes-derby-shoes-brogue-shoes': 'Derby shoes & Brogue shoes', 'shoes-boots': 'Boots',
  'shoes-court-shoes': 'Court shoes', 'shoes-espadrilles': 'Espadrilles', 'shoes-slip-ons': 'Slip ons',
  'shoes-slippers': 'Slippers', 'shoes-sports-shoes': 'Sports shoes',
  'bags-messenger-shoulder-bags': 'Messenger / Shoulder bags', 'bags-rucksacks': 'Rucksacks',
  'bags-shopper-bags': 'Shopper bags', 'bags-briefcases': 'Briefcases',
  'bags-computer-bags': 'Computer bags', 'bags-pencil-cases': 'Pencil Cases',
  'bags-pouches-clutches': 'Pouches / Clutches', 'bags-sports-bags': 'Sports bags',
  'bags-suitcase': 'Suitcase', 'bags-travel-bags': 'Travel bags',
  'bags-vanity-bags-toiletry-bags': 'Vanity bags / Toiletry bags', 'bags-wallets-purses': 'Wallets / Purses',
  'clothes-jackets': 'Jackets', 'clothes-t-shirts-polo-shirts': 'T-shirts & Polo shirts',
  'clothes-joggers-tracksuits': 'Joggers & Tracksuits', 'clothes-jumpers-cardigans': 'Jumpers & Cardigans',
  'clothes-swimwear': 'Swimwear', 'clothes-bodysuits': 'Bodysuits',
  'clothes-boxer-shorts': 'Boxer shorts', 'clothes-boxers': 'Boxers', 'clothes-coats': 'Coats',
  'clothes-dress-shirts': 'Dress shirts', 'clothes-fleece': 'Fleece', 'clothes-jeans': 'Jeans',
  'clothes-jumpsuits-dungarees': 'Jumpsuits / Dungarees', 'clothes-leggings': 'Leggings',
  'clothes-pyjamas-nightgowns': 'Pyjamas / Nightgowns', 'clothes-shorts': 'Shorts',
  'clothes-socks-tights': 'Socks and tights', 'clothes-suits-ties': 'Suits and Ties',
  'clothes-trousers': 'Trousers', 'clothes-underpants-brief': 'Underpants / Brief',
  'accessories-shoe-accessories': 'Shoe accessories', 'accessories-care': 'Care',
}

function ActiveFilters({ filters, onRemove }) {
  const chips = []

  if (filters.gender) chips.push({ key: 'gender', label: filters.gender.charAt(0).toUpperCase() + filters.gender.slice(1) })
  if (filters.style) {
    filters.style.split(',').forEach(slug => {
      chips.push({ key: 'style_' + slug, label: STYLE_LABELS[slug] || slug })
    })
  } else if (filters.category) {
    chips.push({ key: 'category', label: filters.category.charAt(0).toUpperCase() + filters.category.slice(1) })
  }
  if (filters.brand) chips.push({ key: 'brand', label: filters.brand })
  if (filters.color) chips.push({ key: 'color', label: filters.color.charAt(0).toUpperCase() + filters.color.slice(1) })
  if (filters.size) chips.push({ key: 'size', label: `Size ${filters.size}` })
  if (filters.minPrice || filters.maxPrice) {
    chips.push({ key: 'price', label: `$${filters.minPrice || 0} - $${filters.maxPrice || '∞'}` })
  }

  return (
    <div id="advanced_fil_ariane" style={{ paddingTop: '14px', marginBottom: '40px' }}>
      {chips.length > 0 && (
        <div className="adv_nouvelle_recherche" id="adv_nouvelle_recherche" style={{ marginBottom: '10px' }} onClick={() => {
          Object.keys(filters).forEach((key) => {
            if (key !== 'page') onRemove(key)
          })
        }}>
          Clear criteria
        </div>
      )}
      {chips.map((chip) => (
        <div key={chip.key} className="adv_fil_ariane_elt">
          <span className="adv_fil_ariane_text">&nbsp;{chip.label}</span>
          <div className="adv_fil_ariane_image" onClick={() => onRemove(chip.key)}>
            <i className="icon-annuler"></i>
          </div>
        </div>
      ))}
      <br className="fin-div" />
    </div>
  )
}

export default ActiveFilters
