export type HeroPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  fit?: "cover" | "contain";
  position?: string;
};

// Authentic APY guest photos. Originals stay out of the client bundle.
export const EXTRA_HERO_PHOTOS: readonly HeroPhoto[] = [
  {
    "src": "/manus-storage/public/apy-hero-golden_eaf800cc.webp",
    "alt": "Smiling guest holding a Golden Retriever puppy at AfroPuppyYoga",
    "width": 937,
    "height": 1250
  },
  {
    "src": "/manus-storage/public/apy-hero-two-goldens_2bfa8fb5.webp",
    "alt": "Guest cuddling two Golden Retriever puppies at AfroPuppyYoga",
    "width": 1000,
    "height": 1000
  },
  {
    "src": "/manus-storage/public/apy-hero-a74387f8-b92e-4144-a1a7-a131903bdd8e-828eca49d1_9e2fb9c8.webp",
    "width": 938,
    "height": 1250,
    "alt": "Guest in pink trousers holding a fluffy brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_2656-20c9619c47_59626d1b.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest seated with a small black puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_2712-6e7c6bb64d_6f3f86b8.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest cuddling a black and tan puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_2733-feb1800e21_a5ec372e.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest smiling with a small black puppy in their arms at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_2804-85b21d092f_70e85d3b.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest relaxing on a yoga mat with a white and brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_2850-88dcaae3a9_24758bdd.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated with a white puppy on their lap at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_2851-8e40ab2831_530f90e0.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest smiling down at a white puppy on their lap at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_2971-7bbf80eab5_a73b66db.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest cuddling a white puppy after class at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_2976-a4fc0225d1_511603ab.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest holding a white puppy beside their face at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3232-5d9ca80690_93d33ffe.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest hugging a fluffy black and white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3234-cdfabae1eb_54a0ab64.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated with a fluffy black and white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3251-aff40a7258_ff028918.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a pink sweatshirt cuddling a tricolour puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3363-edc45268a8_010c1419.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest smiling with a small grey puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3375-4f31975531_ed571884.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests holding puppies together after class at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3545-241498a5b6_71e27aee.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated on a yoga mat cuddling a grey and white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3628-8998a3a459_2f4534e1.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a cream sweater holding two puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3694-0878586561_cbd5892c.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a cream sweater holding a black puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3698-7af950dd97_dd9f02d4.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest smiling with a fluffy brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3765-db92bade7b_cfda6151.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests seated together with a fluffy puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3855-01cbaef855_068ea503.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest cuddling a cream puppy over their shoulder at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_7777-efb44fd694_3bf879b3.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated with a fluffy puppy resting in their arms at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_7796-3a5e1f1fd3_a162c8ba.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests relaxing together with a fluffy brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_7953-1086578e2a_29e05407.webp",
    "width": 937,
    "height": 1250,
    "alt": "Three guests kneeling together with fluffy puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8011-6e2db4bb6f_77015f39.webp",
    "width": 937,
    "height": 1250,
    "alt": "Four friends seated together cuddling puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8056-3a1e50de02_b282acb8.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest holding a fluffy brown puppy beside their face at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8061-c15fdaf499_74627763.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a green top smiling with a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8102-afb4f9d39c_848e7850.webp",
    "width": 937,
    "height": 1250,
    "alt": "Three guests seated on yoga mats with a puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8103-ffad4f31ef_749015c6.webp",
    "width": 937,
    "height": 1250,
    "alt": "Three friends smiling together with a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8106-e5fa541b1d_601a81e2.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests cuddling fluffy brown puppies after class at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8114-827e412b5c_716763ac.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in blue activewear seated with a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8377-2caca06f2b_0fea9960.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a blue sweatshirt cuddling a small brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8379-e95c4d3bc2_e1e8b386.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest in blue holding a puppy near their face at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8400-709f168f86_6790d2b0.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests cuddling a small puppy together at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8650-e9f0f2a5ff_eb88cc5b.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests seated with a black and white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8957-042d19730d_8ecbbaf5.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a cream sweater cuddling a fluffy white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_8961-a674136942_507df8ee.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest kissing a fluffy white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9089-0c549af19c_8581c1df.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest cuddling a small brown dachshund beside their face at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9114-78ad867106_104db37e.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated on a yoga mat holding two brown puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9230-2c74d31013_f1ee6947.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two friends seated together holding small puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9234-d838d656b1_a58d0d5e.webp",
    "width": 937,
    "height": 1250,
    "alt": "Three guests seated together holding puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9240-4c73d987e7_8b1b3cd0.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in red leggings seated with a small puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9241-02d4a61c5b_b9e0721f.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in pink leggings smiling with a small puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9547-fbc40cc90b_7d8815f3.webp",
    "width": 937,
    "height": 1250,
    "alt": "Three friends seated together with a black and white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9572-de1b0c719d_78f54dce.webp",
    "width": 937,
    "height": 1250,
    "alt": "Three guests standing together cuddling puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9838-2c6eabaf43_20d500a1.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in black activewear holding a small white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9842-e733cc5ff5_791a6086.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest looking back while cuddling a white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9843-82bfdac6f6_1eaa08a0.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest holding a white puppy over their shoulder at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9861-caeb4583c6_5da08b45.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest smiling over their shoulder with a white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9864-c4ba45b069_dd578a72.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a grey sweatshirt cuddling a white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9888-83f462da79_1e41ae90.webp",
    "width": 937,
    "height": 1250,
    "alt": "Four friends smiling together with white puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_9933-a1c7364803_4dbc764d.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests kneeling together cuddling a white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3454-be5ae10d2c_a6dab4dd.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest seated with a brown and white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3626-f46c7630ef_e698d529.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a cream sweater cuddling two golden puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3699-6d4143256b_39f9a4df.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest holding a fluffy brown puppy beside their face at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3750-3bb85391dc_4581b397.webp",
    "width": 937,
    "height": 1250,
    "alt": "Three guests seated together holding fluffy puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3762-9934ddd95a_93427488.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two friends seated together with a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3846-ae65c218c1_eff0970c.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a dark sweatshirt holding a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3865-241efd56b0_74e9a9d3.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in grey activewear holding a golden puppy beside their face at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3867-5c33df580c_b2394465.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest smiling with a golden puppy in their arms at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3879-48720dbcef_56d9633b.webp",
    "width": 937,
    "height": 1250,
    "alt": "Four friends standing together holding puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3885-6bd1724b53_d8c5b94f.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated on a yoga mat cuddling a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3891-d969e15cae_6cf07ad1.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a black sweatshirt cradling a sleeping puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3895-c90da8ec7d_a76edb6d.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest holding a golden puppy against a cream wall at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4024-e2549f1f3b_92ea2cf4.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a lilac top seated with a fluffy black puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4057-35b9b7e82b_067ac016.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated cross-legged cuddling a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4133-1613de75e8_8ae4523e.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in black activewear seated with a grey puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4157-adfb265946_96f8862d.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest in grey activewear holding a small puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4160-d02a20051e_6b133430.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a grey headscarf seated with a grey puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4219-c36a062ac0_e5bf4e4f.webp",
    "width": 937,
    "height": 1250,
    "alt": "Young guest cuddling a grey puppy after yoga at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4229-946b8ba13f_d433707e.webp",
    "width": 937,
    "height": 1250,
    "alt": "Young guest smiling with a cream puppy in their arms at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4383-c42e104972_c2932ddf.webp",
    "width": 937,
    "height": 1250,
    "alt": "Young guest in a grey sweatshirt holding a fluffy black puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4388-a68b97e882_27928947.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest with glasses cuddling a fluffy golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4433-2e0dfcd053_88195626.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated on a yoga mat holding a fluffy brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4546-6f4be9eda8_633fc276.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a white sweatshirt seated with a fluffy black puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4619-bf815c7f72_31159384.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest with glasses holding a fluffy cream puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4702-70f48c30a8_f42791c3.webp",
    "width": 937,
    "height": 1250,
    "alt": "Young guest seated cross-legged holding a black and tan puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4736-717fc5605a_f3a6edca.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest smiling while cuddling a black and tan puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4813-41453bc149_c0c746bd.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest holding a black and tan puppy against a cream wall at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_4895-2ea37ce04c_b1ab069b.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests seated together holding grey puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5015-7d465afca4_d7fe38f3.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a lilac sweatshirt smiling with a grey puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5123-fc0a761cb7_5e9cdd99.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest with glasses seated with a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5127-0df64a31a3_0863bb2a.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a white top cuddling a golden puppy on a yoga mat at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5161-d26f0e0653_81ab3603.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest in a red shirt holding a golden puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5274-5caa88c11d_4cfd1360.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest smiling over their shoulder with a grey puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5429-91ad93dfc6_17c96ac8.webp",
    "width": 937,
    "height": 1250,
    "alt": "Group of friends posing together with puppies after yoga at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5431-518ea82309_995a302d.webp",
    "width": 937,
    "height": 1250,
    "alt": "Group of guests smiling together with puppies in the studio at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5468-7092efa968_0149f8fb.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a blue sweatshirt seated with a grey puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5498-72f087b8ce_f0cea596.webp",
    "width": 937,
    "height": 1250,
    "alt": "Group of guests kneeling and standing together with puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5512-e14888641f_ca286c1b.webp",
    "width": 937,
    "height": 1250,
    "alt": "Three guests standing together holding small puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5645-649bae3b13_b31d4ba6.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two friends standing together holding black and tan puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5815-7df846e71a_18106475.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a burgundy top seated with a black and tan puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5858-d0fe1aee04_5262d9d9.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest holding a black and tan puppy beside their face at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5864-d9171e575f_580212b3.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest cuddling a black and tan puppy against a cream wall at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_5981-fc9527fd35_209755c7.webp",
    "width": 937,
    "height": 1250,
    "alt": "Four guests kneeling together cuddling small puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6043-2aa928def9_9b62f23c.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two friends standing together holding small brown puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6054-9b1b05ad47_b918d5b5.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests seated together with a brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6060-40d2318314_8cf3abb1.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in red plaid trousers seated with a brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6120-c921550a14_a32ca254.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests seated together cuddling a small brown puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6138-63f29fcf3e_dc9c2f8b.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests smiling together with brown puppies on their laps at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6226-a67bfd324f_02094234.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests seated together holding fluffy cream puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6302-cd83f98056_6839d312.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in black activewear holding a cream puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6314-01bc4ee81a_e956e6f7.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest with glasses cuddling a fluffy cream puppy beside their face at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3058-cc547cd1f2_d236baa6.webp",
    "width": 937,
    "height": 1250,
    "alt": "Group of guests and children posing together with puppies after class at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3076-c907f9ff0d_edb53c1a.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest and two children seated together cuddling a small black puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3081-bce5e346e9_05f1ce22.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest in grey activewear holding a grey and white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3167-bf2cec1a7d_b648396c.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest seated with a grey puppy in their arms at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3185-8a1786de19_36e4517c.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated in the studio holding a fluffy tricolour puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3211-c4210228d4_b3b99c2e.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest holding two grey puppies on a blue yoga mat at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3242-2034e899d5_438a415d.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two friends seated together holding fluffy tricolour puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_3289-1cef1d83b4_2667f6d8.webp",
    "width": 937,
    "height": 1250,
    "alt": "Two guests seated on yoga mats cuddling tricolour puppies at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6524-7a26d562df_138e9048.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest in a taupe sweatshirt cuddling a grey puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6502-51e5c26c54_bec86331.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in black activewear smiling as a puppy nuzzles their cheek at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6499-72bb1ce38c_79e07143.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest wearing glasses holding a brown and white puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6453-3f249c9ec4_5a6f0139.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest gently cuddling a light-coloured puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6463-7032cb51b3_222f0cd2.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest holding a light-coloured puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6434-bc189dc284_58dc789c.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in navy activewear seated with a fluffy puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6435-93e74bcba6_9aded02f.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest seated on a mat cuddling a fluffy puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6429-a6595d9295_bbf8fd8f.webp",
    "width": 937,
    "height": 1250,
    "alt": "Smiling guest holding a fluffy black and tan puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6375-f5a57724c7_a16e8d1a.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest seated on a yoga mat holding a cream puppy at AfroPuppyYoga"
  },
  {
    "src": "/manus-storage/public/apy-hero-img_6585-73a9fab587_252f3bfe.webp",
    "width": 937,
    "height": 1250,
    "alt": "Guest in a fleece jacket cuddling a grey puppy beside their face at AfroPuppyYoga"
  }
];
