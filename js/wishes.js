import { sanitizeVisitorDisplayName } from "./visitor.js";

const NAME_TOKEN = "{name}";
const FALLBACK_GUEST_NAME = "друже";

export const GIFT_ASCII_EMBLEMS = Object.freeze([
  [
    "       _.-*~*-._       ",
    "     .'  (\\ /)  '.     ",
    "    +=====(*)=====+    ",
    "    |     |#|     |    ",
    "    +-----+-----+    "
  ].join("\n"),
  [
    "      .~*  ^  *~.      ",
    "     /   \\(|)/   \\     ",
    "   .+=====[*]=====+.   ",
    "   ||     |||     ||   ",
    "   '+=====+=====+'   "
  ].join("\n"),
  [
    "      * .-(@)-. *      ",
    "       / / | \\ \\       ",
    "    .-+====+====+-.    ",
    "    | :    |    : |    ",
    "    '-+====+====+-'    "
  ].join("\n")
]);

export const WISHES_BY_PERSON = {
  vlad: {
    greetingTitle: "З Новим 2027 роком, КАПИТАН!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Удачі в навчанні та роботі",
        body: "Владосік, нехай в 2027 році ти втримаєш, ато і підвищищ свою планку. Бажаю, аби в навчання тобі давалось так же легко та з цікавістю. Аби ти знаходив вакансії до смаку, і нарешті зміг працювати, де подобається, в цьому великому 2027 році!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Друзів та близьких поруч",
        body: "Нехай в прийдешньому році ти заведеш ще більше дорогоцінних знайомств. Аби проведений час з друзями був незабутній. Бажаю, аби ти знайшов нарешті свою грязнульку. А може і дві. А може і три..."
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Найкращого",
        body: "Бажаю, щоб 2027-й подарував десятки істрій, моментів та досвіду. Нехай він стане самим сваговим та запам'ятовуваним роком. Живи, кайфуй, вдосконалюйся, будь капітаном, а не роблокс малльчіком!"
      }
    ]
  },
  ksyusha: {
    greetingTitle: "З Новим 2027 роком, Ксюша!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Знайти себе та своє місце",
        body: "Звичайно, року недостатньо, аби знайти себе та своє місце, але бажаю, щоб 2027-й наблизив тебе до цього якомога більше. Аби ти стала на десять кроків ближче до того, чого хочеш і чого чекаєш від життя. Знайшла те, що тобі подобається, і трималася цього."
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Чудових людей та цікавих історій",
        body: "Аби ти залишалася такою ж приємною та чудовою людиною. Аби й надалі набувала досвіду, переживала цікаві історії та відкривала для себе щось нове. Аби менше в житті було сосіків, а більше приємних тобі людей. І, звичайно, аби ти залишалася настільки ж гарною!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Трохи більше щастя",
        body: "Бажаю тобі якомога більше моментів, коли ти щиро щаслива. Аби знаходилися приводи посміхатися навіть у звичайнісінькі дні. Щоб було що згадати, над чим посміятися і чого чекати з нетерпінням. Нехай 2027-й буде сповнений приємних несподіванок, маленьких перемог та моментів, які захочеться пережити ще раз. Зі святом, Ксюша!"
      }
    ]
  },
  dima: {
    greetingTitle: "З Новим 2027 роком, Дімчик!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Навчання та власний шлях!",
        body: "Дімон, нехай у 2027 році навчання приносить менше головняка, а більше результатів. Не парся через кожну дрібницю, але й не губи зв'язок з уніком! Бажаю знайти своє місце, справу до душі та нарешті зрозуміти, куди хочеться рухатися далі."
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Грошей та достатку!",
        body: "Бажаю знайти роботу мрії, заробляти багато деняк і ні в чому собі не відмовляти. Нехай гаманець завжди буде повним, можливостей стає більше, а життя дозволяє просто жити да не тужити!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Кайфу та життєвої мазі!",
        body: "Нехай зі Свєткою все нарешті налагодиться, а на особистому фронті запанує мир. Бажаю побільше незабутніх моментів, щирих посмішок та приємних пригод. Менше загонів, більше кайфу! Хто ж все таки з нас Спутнік, ну?)"
      }
    ]
  },
  kirill: {
    greetingTitle: "З Новим 2027 роком, КІРЮХА!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Нова країна — нові можливості!",
        body: "Кірюха, бажаю тобі максимально успішно освоїтись у Данії! Нехай переїзд пройде без зайвих нервів, пригод та бюрократичних приколів. Бажаю знайти своє місце, людей, з якими буде комфортно, та справу, яка буде приносити не тільки гроші, а й задоволення. Нехай цей переїзд стане початком чогось дійсно великого, а не просто зміною локації на карті!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Успіхів та свого шляху!",
        body: "Бажаю, аби в 2027 році ти нарешті знайшов те, чим хочеш займатись, і головне — аби воно в тебе виходило! Ти вже стільки сил вклав у програмування, стільки співбесід пройшов, що пора вже отримувати свої заслужені плюшки. Але навіть якщо доведеться трохи змінити курс — не парся. Не обов'язково все життя йти одним маршрутом, головне — не стояти на місці!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Людей, емоцій та максимального двіжу!",
        body: "Бажаю, аби ти залишався таким же відкритим, добрим, веселим та заводним чуваком, яким тебе всі знають. Нехай поруч завжди будуть люди, з якими можна і посміятись до сліз, і поговорити про все на світі, і спонтанно вписатись у якусь чергову авантюру. Більше незабутніх моментів, нових знайомств, подорожей та історій, які потім буде соромно, але дуже весело згадувати. Не втрачай свого вайбу, кайфуй від життя та підкорюй нові горизонти!"
      }
    ]
  },
  guest: {
    greetingTitle: "З Новим 2027 роком, {name}!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Миру, світла та щасливих змін",
        body: "{name}, нехай 2027 рік принесе у твоє життя мир, спокій, тепло й багато світлих подій! Бажаю, щоб кожен день нового року дарував добрі новини, додавав сил і наближав до здійснення найважливіших мрій."
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Натхнення, здоров'я та добробуту",
        body: "Нехай у 2027 році всі починання складаються вдало, ідеї знаходять підтримку, а праця приносить радість і достаток. Міцного здоров'я, внутрішньої гармонії та невичерпної енергії для всього, що робить тебе щасливішою людиною, {name}!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Затишку й теплих митей поруч із близькими",
        body: "Бажаю, щоб новий рік був щедрим на щирі усмішки, затишні вечори, добрі зустрічі та приємні несподіванки. Нехай у твоєму домі завжди панують злагода, любов і святковий настрій, {name}. З Новим 2027 роком!"
      }
    ]
  }
};

function interpolateGuestName(template, safeName) {
  if (typeof template !== "string") {
    return "";
  }
  if (!template.includes(NAME_TOKEN)) {
    return template;
  }
  const targetName = safeName || FALLBACK_GUEST_NAME;
  const replaced = template.split(NAME_TOKEN).join(targetName);
  return replaced.charAt(0).toLocaleUpperCase("uk") + replaced.slice(1);
}

export function getGiftCountForVisitor(visitorProfile) {
  const profileId =
    visitorProfile &&
    typeof visitorProfile.id === "string" &&
    Object.prototype.hasOwnProperty.call(WISHES_BY_PERSON, visitorProfile.id)
      ? visitorProfile.id
      : "guest";
  const entry = WISHES_BY_PERSON[profileId] || WISHES_BY_PERSON.guest;
  return Array.isArray(entry.gifts) ? entry.gifts.length : 0;
}

export function getWishForVisitor(visitorProfile, giftIndex = 0) {
  const hasKnownFriend =
    visitorProfile &&
    typeof visitorProfile.id === "string" &&
    visitorProfile.id !== "guest" &&
    Object.prototype.hasOwnProperty.call(WISHES_BY_PERSON, visitorProfile.id);

  const personId = hasKnownFriend ? visitorProfile.id : "guest";
  const personWishes = WISHES_BY_PERSON[personId] || WISHES_BY_PERSON.guest;
  const gifts = Array.isArray(personWishes.gifts) ? personWishes.gifts : [];
  const totalGifts = gifts.length || 1;

  const numericIndex = Number.isFinite(Number(giftIndex))
    ? Math.trunc(Number(giftIndex))
    : 0;
  const safeIndex = Math.max(0, Math.min(totalGifts - 1, numericIndex));
  const selectedGift = gifts[safeIndex] || {
    boxLabel: `[ ПОДАРУНОК #${safeIndex + 1} ]`,
    headline: "Новорічне побажання",
    body: "Щасливого та мирного Нового 2027 року!"
  };

  const rawDisplayName =
    visitorProfile && typeof visitorProfile.displayName === "string"
      ? visitorProfile.displayName
      : "";
  const safeDisplayName = sanitizeVisitorDisplayName(rawDisplayName);

  let greetingTitle = personWishes.greetingTitle || "З Новим 2027 роком!";
  let body = selectedGift.body || "";

  if (personId === "guest") {
    if (greetingTitle.includes(NAME_TOKEN)) {
      greetingTitle = safeDisplayName
        ? greetingTitle.split(NAME_TOKEN).join(safeDisplayName)
        : "З Новим 2027 роком!";
    } else if (safeDisplayName) {
      greetingTitle = `З Новим 2027 роком, ${safeDisplayName}!`;
    }
    body = interpolateGuestName(body, safeDisplayName);
  }

  const boxLabel = selectedGift.boxLabel || `[ ПОДАРУНОК #${safeIndex + 1} ]`;
  const emblem =
    GIFT_ASCII_EMBLEMS[safeIndex % GIFT_ASCII_EMBLEMS.length] ||
    GIFT_ASCII_EMBLEMS[0];

  return {
    personId,
    giftId: safeIndex + 1,
    giftIndex: safeIndex,
    totalGifts,
    greetingTitle,
    boxLabel,
    ribbonText: `* ~ * ~ ${boxLabel} ~ * ~ *`,
    headline: selectedGift.headline || "",
    body,
    asciiEmblem: emblem
  };
}
