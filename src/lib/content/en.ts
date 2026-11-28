/**
 * English product copy for the core product pages. German stays the source of
 * truth in `products.ts`; these texts are used when the visitor switches to EN.
 */
export interface ProductTranslation {
	lead: string;
	aroma?: string;
}

export const productTranslations: Record<string, ProductTranslation> = {
	'/essenzen/mandarine-geist': {
		lead: 'A particularly aromatic variety within the large citrus family. To let its delicate floral notes unfold, the peel is removed in thin strips and macerated without pressure.',
		aroma:
			'Intensely fresh, zesty, almost tangerine-like, lightly floral, ripe-fruity and slightly woody. Intense and complex on the nose and palate. A single drop is like a juicy, freshly pressed mandarin.'
	},
	'/essenzen/zitronen-verbena-geist': {
		lead: 'Lemon verbena — the fragrant verbena — comes from the verbena family. Despite its strong lemon-like scent it is not botanically related to the lemon, but can replace it aromatically.',
		aroma:
			'Pronounced citrus aroma on the nose. After a few seconds a slightly green-woody note appears, complemented on the palate by floral tones. The fresh citrus note lingers.'
	},
	'/essenzen/brombeer-geist': {
		lead: "The aromatic, many-faceted blackberry belongs to the rose family. Intense aromas develop especially in strong sunshine — in particular the 'white musk' note reminiscent of pine forests in summer.",
		aroma:
			'Intense dark-berry aromas, reminiscent of blackcurrant leaves, rose and violet, with an impression of white musk on the palate. Long-lasting.'
	},
	'/essenzen/vogelbeere-geist': {
		lead: 'Before maceration the coral-red rowan berry is carefully freed of leaves and stalks. The stubborn berries yield distinctly fruity-woody aromas prized by lovers of rare spirits.',
		aroma:
			'Full-fruity, slightly woody and green-fresh aromas with subtly embedded bitter-almond notes, creating an exceptionally long and complex experience on nose and palate.'
	},
	'/essenzen/rosen-monarde-geist': {
		lead: 'The rose monarda, a type of wild bergamot, more than lives up to its name. Its flowers are a haven for insects and bees, equally captivated by the scent of roses.',
		aroma:
			'Intense floral aromas reminiscent of freshly opened fragrant roses. Slightly green on the nose alongside the floral notes, floral-spicy on the palate.'
	},
	'/essenzen/koriander-geist': {
		lead: 'Coriander carries different aromas in leaf and seed. The more aromatic seed, with its sweetish scent, is used in many dishes around the world.',
		aroma:
			'Intense, pronounced floral-fruity aromas on the first nose — reminiscent of rose and lychee. Leaves a sweetish impression with slightly woody-spicy notes on the palate.'
	},
	'/essenzen/argentinische-minze-geist': {
		lead: 'Argentine mint, with its long thin stems, is every bit as intense as its better-known sister lemon verbena. The small rough leaves release an extraordinary amount of aroma when touched.',
		aroma:
			'First nose: fresh green, like freshly cut leaves with a harmonious hint of spearmint. A hint of citrus peel appears on the second nose, finishing slightly herbaceous-woody on the palate.'
	},
	'/essenzen/eucalyptus-geist': {
		lead: "Eucalyptus has undiscovered facets beyond the familiar 'winter scent'. Its intensely green aroma, the freshness associated with menthol and a fruity aftertaste make it a rewarding discovery for kitchen and bar.",
		aroma:
			'The first nose is dominated by a refreshingly green note reminiscent of fresh myrtle leaves and just-cut rosemary. Intense herbal freshness, with a slightly bitter herbal note on the palate.'
	},
	'/essenzen/cistrose-geist': {
		lead: 'The bushy shrubs with white flowers grow in the Mediterranean maquis. Once you touch the leaves they leave an aromatic resin — labdanum — an important fragrance ingredient in perfumery.',
		aroma:
			'Intensely herbal, slightly resinous and smoky — aromatic on the first nose and woody-herbal on the palate. Lightly bitter with a long aromatic finish.'
	},
	'/essenzen/silber-wermut-geist': {
		lead: 'Silver wormwood is a variety of wormwood with less bitterness than the classic kind, but a particularly harmonious, intense aroma — a special alternative in the kitchen and at the bar.',
		aroma:
			'Herbal, floral aromas on the first nose, reminiscent of holy herb. Slightly waxy, only a little bitterness and earthy on the finish. Intense and long-lasting!'
	},
	'/gins/ginn': {
		lead: 'Ginn is designed for a masculine perception, for palate people — the aromas unfold mainly in the mouth. Herbal, woody-resinous accents and citrus notes dominate, alongside the typical juniper with orange, bay leaf and rosemary, with a slightly peppery tingle.'
	},
	'/gins/ginnie': {
		lead: 'Ginnie appeals to a feminine perception, to nose people. Floral-spicy from cardamom, lavender and jasmine, it is already very present on the first nose, before clove, coriander and angelica root delight the palate with a long-lasting sensory impression.'
	}
};

const familyNames: Record<string, string> = {
	ZITRUS: 'Citrus',
	FRUCHTIG: 'Fruity',
	FLORAL: 'Floral',
	GRÜN: 'Green',
	HERBAL: 'Herbal'
};

export const englishFamilyName = (name: string): string => familyNames[name] ?? name;
