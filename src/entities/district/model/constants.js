// Центральный справочник районов. Единственный источник правды
// о slug (URL), code (id в БД) и districtName (district_name в БД).

export const DISTRICTS = [
  {
    code: 'CAO',
    slug: 'central',
    districtName: 'Центральный',
    director: {
      name: 'Бабенко Евгений Петрович',
      position: 'Председатель Совета ветеранов Центрального административного округа города Москвы',
      address: 'Москва, ул. Новая Басманная, д.37/1',
      email: 'svcao@yandex.ru',
      phone: '8-499-263-05-01, 8-499-263-04-90',
    },
  },
  {
    code: 'SAO',
    slug: 'north',
    districtName: 'Северный',
    director: {
      name: 'Курочкин Владимир Николаевич',
      position: 'Председатель Совета ветеранов Северного административного округа города Москвы',
      address: 'Москва, Астрадамский пр., д.4, корп. 1',
      email: 'sovet-sao2013@yandex.ru',
      phone: '8-495-611-73-45, 8-495-611-56-79',
    },
  },
  // TODO: остальные 10 районов — заполни по образцу (скопируй из старых окон)
  { code: 'VAO',
    slug: 'east',
    districtName: 'Восточный',
    director: {
        name: 'Ивановский Виктор Сергеевич',
        position: 'Председатель Совета ветеранов Восточного административного округа города Москвы',
        address: 'Москва, Преображенская пл., д.9',
        email: 'sovet.vet.vao.org@mail.ru',
        phone: '8-495-652-89-01; 8-495-652-89-01'
    } },
  { code: 'SVAO', 
    slug: 'northeast',
    districtName: 'Северо-Восточный',
    director: {
        name: 'Денисова Тамара Николаевна',
        position: 'Председатель Совета ветеранов Северо-Восточного административного округа города Москвы',
        address: 'Москва, проспект Мира, д.104',
        email: 'svsvao@yandex.ru',
        phone: '8-495-680-06-76; 8-495-680-48-74',
    } },
  { code: 'SZAO', 
    slug: 'northwest',  
    districtName: 'Северо-Западный',  
    director: {
        name:'Бережной Владимир Николаевич',
        position:'Председатель Совета ветеранов Северо-Западного административного округа города Москвы',
        address:'Москва, ул. Вишневая, д.2 корп. 14',
        email: 'svsvao@yandex.ru',
        phone: '8-495-680-06-76, 8-495-680-48-74'
    } },
  { code: 'ZAO',  
    slug: 'west',        
    districtName: 'Западный',         
    director: {} },
  // { code: 'UAO',  slug: 'south',       districtName: 'Южный',             director: {...} },
  // { code: 'UVAO', slug: 'southeast',   districtName: 'Юго-Восточный',     director: {...} },
  // { code: 'UZAO', slug: 'southwest',   districtName: 'Юго-Западный',      director: {...} },
  // { code: 'NovAO', slug: 'novomoskovsky', districtName: 'Новомосковский', director: {...} },
  // { code: 'TroAO', slug: 'troitskiy',  districtName: 'Троицкий',          director: {...} },
  // { code: 'ZelAO', slug: 'zelenograd', districtName: 'Зеленоградский',    director: {...} },
];

export const DISTRICT_BY_CODE = Object.fromEntries(DISTRICTS.map(d => [d.code, d]));
export const DISTRICT_BY_SLUG = Object.fromEntries(DISTRICTS.map(d => [d.slug, d]));