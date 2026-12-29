export interface ProductVariant {
  id: 'original' | 'extra' | 'natt';
  name: string;
  shortName: string;
  strength: string;
  form: string;
  price: number;
  summary: string;
  image: string;
  imageAlt: string;
  dosage: string;
  activeIngredients: string[];
  indication: string;
  onset: string;
  sideEffects: string[];
  storage: string;
  deliveryTag: string;
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_puk_apothecary_1798533037023.jpg',
  alt: 'Minimalistisk brun apoteksflaska och vit förpackning på ljus kalksten i nordiskt dagsljus',
};

export const PRODUCT_VARIANTS: ProductVariant[] = [
  {
    id: 'original',
    name: 'Puk Puk Puk Original',
    shortName: 'Original',
    strength: '500 mg Digital',
    form: 'Digitalt e-postbrev',
    price: 0,
    summary: 'Balanserad vardagsdos för milda måndagar, långdragna möten och allmän förvirring.',
    image: '/src/assets/images/product_puk_original_1798533038222.jpg',
    imageAlt: 'Frostat vitt apoteksglas med skogsgrönt lock för Puk Puk Puk Original',
    dosage: '1 mail vid behov, dock högst 3 gånger per dag. Läses långsamt tillsammans med ett glas vatten.',
    activeIngredients: [
      'Digitalt kaffeextrakt (0 mg koffein)',
      'Torr nordisk humor (500 mg)',
      'Spolning av olästa notiser (spårmängder)',
    ],
    indication: 'Klassisk vardagslindring när skärmen känns lite för ljus.',
    onset: 'Omedelbart vid öppnat mail',
    sideEffects: [
      'Lätt leende utan tydlig anledning',
      'Kortvarig vilja att svara "Puk Puk Puk" i chatten',
      'Spontan ordning på skrivbordet',
    ],
    storage: 'Förvaras i inkorgen eller i mappen "Viktigt". Tål både ljust och mörkt läge.',
    deliveryTag: 'Alltid 0 kr',
  },
  {
    id: 'extra',
    name: 'Puk Puk Puk Extra',
    shortName: 'Extra',
    strength: '1000 mg Digital',
    form: 'Förstärkt bilagsfri utgåva',
    price: 0,
    summary: 'Dubbelstyrka framtagen för sena fredagsleveranser, kraschade kalkylark och regniga tisdagar.',
    image: '/src/assets/images/product_puk_extra_1798533037899.jpg',
    imageAlt: 'Mörkbrun apoteksflaska och vit ask för Puk Puk Puk Extra',
    dosage: '1 mail vid akuta bekymmer. Kombineras med fördel med 5 minuters paus från flikar.',
    activeIngredients: [
      'Koncentrerat lugn (1000 mg)',
      'Kallbryggd ironi (150 mg)',
      'Osynliga godkännanden (2 st)',
    ],
    indication: 'Extra kraftfull digital paus när kalendern har fler block än luft.',
    onset: 'Cirka 10 sekunder efter läst ämnesrad',
    sideEffects: [
      'Plötslig lättnad i axlarna',
      'Oförklarlig tillfredsställelse av att klicka "Arkivera"',
      'Mild benägenhet att vidarebefordra receptet till en vän',
    ],
    storage: 'Förvaras oåtkomligt för brådskande mötesbokningar.',
    deliveryTag: 'Dubbel styrka',
  },
  {
    id: 'natt',
    name: 'Puk Puk Puk Natt',
    shortName: 'Natt',
    strength: '250 mg Digital',
    form: 'Tyst kvällsleverans',
    price: 0,
    summary: 'Mjuk och diskret kvällsdos utan utropstecken, anpassad för trötta ögon före läggdags.',
    image: '/src/assets/images/product_puk_natt_1798533038494.jpg',
    imageAlt: 'Frostad grågrön kvällsflaska på rund sten för Puk Puk Puk Natt',
    dosage: '1 mail 20 minuter före sänggående. Undvik att svara på fler meddelanden efter intag.',
    activeIngredients: [
      'Tysta versaler (250 mg)',
      'Avstängda notisljud (100 %)',
      'Mjuk skärmljusfilter-metafor',
    ],
    indication: 'Skonsam nedvarvning för dig som fortfarande råkar öppna jobbet efter klockan nio.',
    onset: 'Efter sista meningen i bipacksedeln',
    sideEffects: [
      'Ökad lust att stänga laptopen',
      'Tyst gäspning',
      'Lugnt sinne inför morgondagens väckarklocka',
    ],
    storage: 'Förvaras i flygplansläge eller på nattduksbordet.',
    deliveryTag: 'Utan utropstecken',
  },
];

export interface LeafletSpec {
  label: string;
  value: string;
}

export const LEAFLET_SPECS: LeafletSpec[] = [
  { label: 'Produktnamn', value: 'Puk Puk Puk (Original, Extra, Natt)' },
  { label: 'Läkemedelsform', value: 'Fiktivt digitalt skämtläkemedel levererat som e-postbrev' },
  { label: 'Pris och frakt', value: '0 kr (helt kostnadsfritt, inga dolda avgifter eller abonnemang)' },
  { label: 'Receptkrav', value: 'Receptfritt — du väljer själv mottagare och antal doser' },
  { label: 'Leveransformat', value: 'Färdigt mail för direkt läsning, .eml-fil, kopierbar text eller utskrift' },
  { label: 'Viktig information', value: 'Produkten är helt påhittad och ersätter aldrig riktig medicin eller sjukvård.' },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'real-medicine',
    question: 'Är Puk Puk Puk ett riktigt läkemedel?',
    answer:
      'Nej. Puk Puk Puk är en helt fiktiv och humoristisk digital produkt skapad som ett skämtrecept. Den innehåller inga riktiga substanser och ska aldrig ersätta verklig vård eller medicinering.',
  },
  {
    id: 'how-email',
    question: 'Hur får jag beställningen på mail?',
    answer:
      'Direkt när du skickar in formuläret skapas ditt färdiga mail i en förhandsvisning på skärmen. Eftersom den här webbplatsen inte är kopplad till en extern mailserver kan du direkt ladda ner mailet som en riktig .eml-fil, kopiera texten, skriva ut receptet eller öppna det färdigifyllda mailet i ditt eget e-postprogram.',
  },
  {
    id: 'actually-free',
    question: 'Kostar det verkligen 0 kr?',
    answer:
      'Ja, alltid. Du behöver varken ange bankkort, personnummer eller skapa något konto.',
  },
  {
    id: 'send-to-friend',
    question: 'Kan jag beställa Puk Puk Puk åt en vän?',
    answer:
      'Absolut. Fyll i din väns namn och e-postadress samt en valfri hälsning, så anpassas både e-receptet och den färdiga mailtexten efter dem.',
  },
];
