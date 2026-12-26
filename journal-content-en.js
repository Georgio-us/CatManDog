const entries = [
  {
    id: 'home',
    section: "Home and safety",
    title: "A cat and a dog in the same house",
    summary: "How to introduce cats and dogs, give each pet a separate space, prevent chasing and spot signs that they feel comfortable together",
    intro: "The cat walks past the dog’s bed. The dog lifts its head, watches for a moment, then settles again. Small moments like this tell you a lot about how safe each pet feels at home.",
    dateModified: '2026-12-01',
    relatedIds: ['play', 'cat-water-intake'],
    sections: [
      { id: 'routes', title: "Prepare escape routes and resting places", paragraphs: [
        "Before bringing another pet home, think about how each animal reacts to unfamiliar cats or dogs. Make a plan for keeping them apart while they settle in.",
        "Give your cat a room the dog cannot enter, with food, water, a litter tray, hiding places and a comfortable spot to sleep.",
        "In shared rooms, check that the cat can reach a high perch or leave without having to squeeze past the dog."
      ] },
      { id: 'scent', title: "Start with smells and sounds behind a closed door", paragraphs: [
        "Once both pets settle into their own spaces, exchange blankets so they can explore each other’s scent. Watch how each reacts to sounds on the other side of the door."
      ] },
      { id: 'safety', title: "First encounters through a barrier", paragraphs: [
        "When both pets stay calm on either side of the door, let them see each other through a secure barrier. Keep the dog on a lead and allow the cat to choose how close to come.",
        "If the dog stiffens, stares or leans forward, increase the distance. Give the cat room to retreat and keep early meetings short."
      ] },
      { id: 'together', title: "When can they be in the same room?", paragraphs: [
        "Move on after several calm meetings. Keep the dog on a lead and give the cat an open escape route. Reward the dog for looking away and settling down.",
        "If the dog tries to chase the cat, calmly guide it away and end the meeting. Return to the barrier if needed. Keep them separate whenever you cannot supervise them and there is a risk of chasing or injury."
      ] },
      { id: 'resources', title: "Sharing a home day to day", paragraphs: [
        "Feed them separately. Make sure both can reach their water and beds, and that the cat can reach the litter tray without passing the dog.",
        "Watch for guarding behaviour around toys, doorways and beds. A blocked route can be enough to stop the other pet entering a room."
      ] },
      { id: 'change', title: "Signs they feel comfortable together", paragraphs: [
        "Look at everyday routines. Can the cat use the litter tray, eat and rest freely? Can the dog look away when the cat moves? Pets can live comfortably together even if they sleep apart.",
        "If the dog has grabbed or injured the cat, separate them and contact a vet. Get professional help before trying further introductions."
      ] },
    ],
    takeaway: { title: "Check your home setup", items: [
      "The cat has somewhere to rest out of the dog’s reach",
      "Both pets can reach their bowls and beds, and the cat can reach the litter tray",
      "The dog can look away and settle during meetings",
      "I can separate them when I cannot supervise or there is a risk of chasing"
    ] },
    sources: [
      { label: "Cats Protection - introductions and safe spaces", url: 'https://www.cats.org.uk/help-and-advice/caring-for-your-cat/cats-and-your-family/dogs-and-other-pets' },
      { label: "Dogs Trust - introductions, separate meals and preventing chasing", url: 'https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/at-home/dogs-and-cats-living-together' },
      { label: "PDSA - preparing your home and introducing pets", url: 'https://www.pdsa.org.uk/pet-help-and-advice/looking-after-your-pet/all-pets/introducing-cats-and-dogs' },
      { label: "Best Friends - Body language and distance", url: 'https://bestfriends.org/pet-care-resources/how-introduce-cats-dogs' },
      { label: "Cats Protection - signs of stress in cats", url: 'https://www.cats.org.uk/help-and-advice/cat-behaviour/cat-stress' },
      { label: "VCA - when to go to the veterinarian after a bite", url: 'https://vcahospitals.com/urgent-care/health-concerns/lacerations-and-abrasions' }
    ]
  },
  {
    id: 'play',
    section: "Life together",
    title: "How to play with your cat at home",
    summary: "How to move a wand toy, try other games and recognise when your cat needs a break",
    intro: "A ball can sit untouched for a week. Roll it past the corner of a box and suddenly your cat is watching. The way a toy moves can make all the difference.",
    dateModified: '2026-12-01',
    relatedIds: ['home', 'cat-water-intake'],
    sections: [
      { id: 'why', title: "Why play together when your cat already has toys?", paragraphs: [
        "Play lets a cat stalk, approach, chase and catch a toy. When you control the movement, you can adapt the game to your cat.",
        "A cat that seems to be doing nothing may be watching closely and waiting for the right moment to pounce.",
        "If your cat is used to playing alone, sit to one side and move the toy away from the cat. Pause and let your cat decide whether to approach."
      ] },
      { id: 'cat', title: "How to make a wand toy interesting", paragraphs: [
        "Sit to one side and drag the toy along the floor a little way from your cat. Let it disappear behind a box, then pause.",
        "When your cat catches the toy, let it hold on with its paws. Move the toy again when your cat releases it."
      ] },
      { id: 'games', title: "Three games without a wand", paragraphs: [
        "Roll a ball past a hiding place. Put a cardboard box on its side and remove staples and tape. Roll a toy past the opening.",
        "Hide a familiar toy mouse behind a box with part of it still showing.",
        "Put a few pieces of your cat’s usual dry food into a simple puzzle feeder. Count them towards the daily portion."
      ] },
      { id: 'signals', title: "What if your cat ignores the toy or tries to bite?", paragraphs: [
        "Offer a game when your cat is awake, in a quiet place it can leave. Try shorter movements and longer pauses.",
        "If a kitten grabs your fingers, withdraw your hands and pause the game. Use a toy that keeps your hands away from teeth and claws."
      ] },
      { id: 'routine', title: "How often to play and which toys to leave out", paragraphs: [
        "Start with a couple of short sessions each day. Adjust their length to your cat’s interest and energy.",
        "For solo play, choose a sturdy ball too large to swallow. Put away wands, strings and toys with loose parts after supervised play.",
        "Leave enough space for your cat to turn and move freely. If your cat suddenly stops playing or seems stiff, speak to your vet."
      ] },
    ],
    takeaway: { title: "Try it today", items: [
      "Roll a toy next to a box and let it stop",
      "Wait for your cat to get ready to pounce",
      "Let your cat catch the toy and see whether it wants another turn",
      "Put the wand away and check the toy for damage"
    ] },
    sources: [
      { label: "AAFP and ISFM - feline needs and hunting game", url: 'https://journals.sagepub.com/doi/full/10.1177/1098612X13477537' },
      { label: "Cats Protection - playing together and choosing safe toys", url: 'https://www.cats.org.uk/help-and-advice/cat-behaviour/cats-and-play' },
      { label: "VCA - play behaviour and biting", url: 'https://vcahospitals.com/bedford-meadows/know-your-pet/play-and-predatory-aggression-in-cats' },
      { label: "AAFP - play in homes with several cats", url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11292941/' },
      { label: "AAHA and AAFP - mobility and behaviour in older cats", url: 'https://www.aaha.org/resources/2021-aaha-aafp-feline-life-stage-guidelines/behavior-and-environmental-needs-senior-cats/' }
    ]
  },
  {
    id: 'travel',
    section: "Walks and travel",
    title: "Travelling with your pet",
    summary: "Documents, carriers, travel by car, train or plane, and what to ask your vet about motion sickness",
    intro: "Before buying tickets, consider whether the trip suits your pet. Check documents for both directions and how your pet will travel on each leg. A cat that struggles even on the way to the vet may be happier staying home with someone it trusts during a short holiday. Start early if you are moving, crossing a border or flying with your pet for the first time.",
    dateModified: '2026-12-01',
    relatedIds: ["choosing-dog-harness", 'cat-water-intake'],
    sections: [
      { id: 'documents', title: "Documents to check before booking", paragraphs: [
        "For a typical trip from Spain to another EU country with your cat or dog, check the EU pet passport, microchip number and rabies vaccination. The vet must identify your pet by microchip before vaccination. The usual wait after the first vaccination is at least 21 days. If the previous vaccination expired before the booster, the waiting period starts again. Show the passport and entry date to your vet, especially for a puppy or kitten.",
        "Check destination and transit requirements. Some destinations require documented tapeworm treatment for dogs. Carry original documents and keep an offline copy."
      ] },
      { id: 'eu-entry', title: "Entering Spain from outside the EU - vaccination and testing dates", paragraphs: [
        "These conditions cover non-commercial travel with your own dog or cat. Your vet checks the microchip before rabies vaccination. The identification and current vaccination details must match the paperwork. An antibody test may be unnecessary if the country or territory of origin is on the current EU list. Check transit countries too.",
        "When testing is required, at least 30 days must pass between the first vaccination and the blood sample. With continuous valid vaccination, another 30-day wait is usually unnecessary. An approved laboratory must record at least 0.5 IU/ml. For standard entry with an animal health certificate, allow at least 90 days between sampling and issue of the certificate.",
        "For pets normally resident in the EU, the 90-day wait does not apply on return if the vet recorded a satisfactory result in the EU pet passport before departure. A satisfactory test remains valid with timely boosters. Show your vet the passport and full itinerary, including the return journey."
      ] },
      { id: 'entry-documents', title: "Animal health certificate, declaration and border checks", paragraphs: [
        "For standard entry from a non-EU country without an accepted passport, you need an EU model animal health certificate from an official vet in the departure country, or an authorised vet with endorsement by the competent authority. For Spain, include a Spanish version. The usual period from issue to the first EU entry check is 10 days, plus the crossing time if travelling by sea.",
        "Include a signed non-commercial movement declaration, certified copies of identification and vaccination details and any required laboratory report. A valid EU pet passport with the relevant entries may replace the certificate on return. Where checks apply, use an authorised travellers’ point of entry in the first EU country. If entering Spain directly, declare your pet at the designated customs point for document and microchip checks.",
        "Check the destination’s rules before leaving Spain for a non-EU country. If you need a veterinary export certificate, your vet can request it through Spain’s CEXGAN system. Check return paperwork separately."
      ] },
      { id: 'before', title: "Getting your pet used to a carrier", paragraphs: [
        "Leave the carrier open at home with a familiar blanket. Let your pet enter and leave freely. Once it settles inside, briefly close the door. Later, lift the carrier and walk a few steps. Start with a short car journey. If your pet becomes distressed, go back a step.",
        "Check the latch, ventilation and base. Make sure your pet has enough room and that the carrier meets the transport operator’s requirements."
      ] },
      { id: 'route', title: "Car restraints and rest stops", paragraphs: [
        "Secure your pet so it cannot move freely around the car or distract the driver. For a cat or small dog, secure a car carrier at the points specified by its manufacturer. Spain’s DGT recommends checking that the restraint has passed impact tests. For larger dogs, use a properly anchored crate or a car safety harness. Save the walking harness for stops.",
        "Keep water and a bowl handy. Attach your dog’s lead before opening the car door. Only open a cat carrier in a secure enclosed space. Never leave a pet alone in a parked car. Shade and partly open windows cannot prevent overheating."
      ], links: [{ label: "Choosing a walking harness for rest stops", articleId: 'choosing-dog-harness' }] },
      { id: 'carriers', title: "What to confirm before travelling by train or plane", paragraphs: [
        "Renfe’s conditions vary by service and fare. Many trains accept pets up to 10 kg in a closed carrier up to 60 × 35 × 35 cm. Some domestic routes offer limited places for dogs up to 40 kg. Check both trains and how to add your pet to each ticket.",
        "Before flying, check cabin eligibility, combined weight, carrier dimensions and where to show documents. Iberia, for example, lists a cabin limit of 8 kg including the carrier. Check the operating airline on every leg. For travel in the hold, check breed and temperature restrictions. Ask your vet about breathing risks for short-nosed pets."
      ] },
      { id: 'medication', title: "Motion sickness, anxiety and sedatives", paragraphs: [
        "If your pet repeatedly swallows, drools or vomits on journeys, describe the symptoms to your vet. They can assess motion sickness and anxiety and discuss treatment if gradual familiarisation is insufficient.",
        "Avoid human sleeping tablets and medicines prescribed for another animal. Ask your vet about testing any prescribed medicine at home, interactions and adverse reactions. IATA advises against sedatives and tranquillisers in both the cabin and the hold. If your pet struggles without medication, discuss other routes or transport options with your vet before booking."
      ] },
      { id: 'bag', title: "What to keep handy", paragraphs: [
        "Pack water, a bowl, a lead, bags, wipes and a spare absorbent pad for stops. Bring familiar food, a blanket and medication, with extra supplies for delays. Check any special feeding schedule with your vet. Save their number and that of an emergency clinic near your destination."
      ], links: [{ label: "How to know if your cat drinks enough water", articleId: 'cat-water-intake' }] },
      { id: 'day', title: "Check identification and fastenings on travel day", paragraphs: [
        "Check the number on your dog’s tag and the microchip contact details. Keep the carrier closed during boarding. If security staff ask you to take your cat out, ask about a private enclosed room first. During delays, find a quiet place to offer water without risking an escape."
      ] },
      { id: 'arrival', title: "The first hours on arrival", paragraphs: [
        "For a cat, start with a quiet room with closed windows, a litter tray, water and a familiar hiding place. Let your pet settle before exploring."
      ] },
    ],
    takeaway: { title: "Checklist before travel", items: [
      "Microchip details checked and rabies vaccination up to date",
      "Passport or certificate, declaration and any required test results packed",
      "Pet booking confirmed for each leg of the journey",
      "My pet is used to the carrier or car restraint",
      "Water, food, absorbent pads, lead and prescribed medicines within reach",
      "Accommodation address and emergency vet’s number saved"
    ] },
    sources: [
      { label: "Your Europe - documentation and requirements for travel around the EU", url: 'https://europa.eu/youreurope/citizens/travel/carry/pets-and-other-animals/index_es.htm' },
      { label: "Ministry of Agriculture (MAPA) - entry, return, forms and checkpoints", url: 'https://www.mapa.gob.es/es/ganaderia/temas/comercio-exterior-ganadero/desplazamiento-animales-compania/viajar-perros-gatos-hurones' },
      { label: "European Commission - third country entry, deadlines and certificate", url: 'https://food.ec.europa.eu/animals/live-animal-movements/dogs-cats-and-ferrets/bringing-pet-eu-non-eu-country_en' },
      { label: "International Cat Care - preparing your cat for travel", url: 'https://icatcare.org/resources/cat-carer-guide-taking-your-cat-to-the-veterinary-clinic-.pdf' },
      { label: "DGT - car restraint and safety systems", url: 'https://www.dgt.es/comunicacion/noticias/20250606-pasajeros-de-cuatro-patas/' },
      { label: "Renfe - conditions for travelling with animals", url: 'https://www.renfe.com/es/es/viajar/informacion-util/mascotas' },
      { label: "Iberia - cabin and hold requirements", url: 'https://www.iberia.com/es/viajar-con-iberia/animales/?market=ES' },
      { label: "IATA - flight preparation and use of sedatives", url: 'https://www.iata.org/en/youandiata/travelers/traveling-with-pets' },
      { label: "VCA - motion sickness in cats", url: 'https://vcahospitals.com/know-your-pet/motion-sickness-in-cats' },
      { label: "VCA - anxiety and motion sickness in dogs", url: 'https://vcahospitals.com/know-your-pet/dog-behavior-and-training---traveling---air-and-car-travel' },
      { label: "AVMA - traveling with dogs and cats", url: 'https://avma.org/resources-tools/pet-owners/petcare/traveling-your-pet-faq' }
    ]
  }
];

const wordCount = article => [article.title, article.summary, article.intro,
  ...article.sections.flatMap(section => [section.title, ...section.paragraphs]),
  ...article.takeaway.items].join(' ').trim().split(/\s+/u).length;

export const articlesEn = entries.map(article => ({ ...article, wordCount: wordCount(article),
  time: `${Math.max(1, Math.ceil(wordCount(article) / 160))} min reading` }));
