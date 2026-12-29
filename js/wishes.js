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
    greetingTitle: "З Новим 2027 роком, Владе!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Сміливих ідей та великих звершень",
        body: "Владе, нехай 2027 рік стане роком твоїх найсильніших рішень і гучних перемог! Бажаю, щоб кожен задум складався точно й красиво, енергії вистачало на найамбітніші цілі, а поруч завжди були надійні люди, з якими будь-яка вершина підкорюється легко."
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Драйву, натхнення та внутрішнього спокою",
        body: "Нехай у новому році улюблені справи приносять справжній драйв і гідні плоди, а вечори дарують затишок і приємне перезавантаження. Бажаю міцного здоров'я, ясного фокусу, впевненості у кожному кроці й добрих новин щотижня, Владе!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Тепла й крутих моментів",
        body: "Бажаю, щоб 2027-й подарував десятки яскравих історій, душевних зустрічей, спонтанних мандрівок і щирого сміху в колі своїх. Нехай удача супроводжує тебе всюди, а дім завжди буде наповнений світлом і теплом. Щасливого Нового року, Владе!"
      }
    ]
  },
  ksyusha: {
    greetingTitle: "З Новим 2027 роком, Ксюшо!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Світла, гармонії та здійснення мрій",
        body: "Ксюшо, нехай 2027 рік огорне тебе теплом, легкістю й натхненням! Бажаю, щоб найзаповітніші мрії здійснювалися ніжно й вчасно, кожен ранок починався з щирої усмішки, а серце відчувало спокій, радість і віру в дива."
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Яскравих вражень і творчого польоту",
        body: "Нехай новий рік відкриє перед тобою чудові можливості, подарує натхненні ідеї, красиві подорожі й приємні відкриття. Бажаю, щоб твої очі завжди сяяли, усі починання розквітали, а доля щедро тішила приємними сюрпризами, Ксюшо!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Затишку, любові та щирих обіймів",
        body: "Бажаю у 2027 році безлічі теплих вечорів, душевних розмов, турботи й людей поруч, які цінують і підтримують тебе у всьому. Нехай кожна пора року приносить свої маленькі дива й велике щастя. Зі святом, Ксюшо!"
      }
    ]
  },
  dima: {
    greetingTitle: "З Новим 2027 роком, Дімо!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Потужного старту й впевнених перемог",
        body: "Дімо, вітаю з Новим 2027 роком! Нехай цей рік дасть потужний імпульс усім твоїм планам, відкриє нові горизонти й принесе круті результати у всьому, за що ти берешся. Бажаю залізної витримки, удачі й невичерпного запасу сил!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Балансу, достатку та гарного настрою",
        body: "Нехай у 2027 році все працює злагоджено й чітко: справи впевнено йдуть угору, ідеї приносять задоволення й добробут, а на відпочинок і друзів завжди вистачає часу. Міцного здоров'я, бадьорості духу та спокійної впевненості, Дімо!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Вірних друзів і легендарних спогадів",
        body: "Бажаю, щоб новий рік запам'ятався яскравими пригодами, теплими зустрічами, добрим гумором і моментами, які захочеться згадувати знову й знову. Нехай у житті завжди панують мир, тепло й взаєморозуміння. З Новим роком, Дімо!"
      }
    ]
  },
  kirill: {
    greetingTitle: "З Новим 2027 роком, Кириле!",
    gifts: [
      {
        boxLabel: "[ ПОДАРУНОК #1 ]",
        headline: "Нових висот і блискучих рішень",
        body: "Кириле, нехай 2027 рік стане часом крутих проривів, сміливих задумів і справжнього задоволення від кожного досягнення! Бажаю, щоб перед тобою відкривалися найкращі можливості, а будь-які виклики перетворювалися на впевнені перемоги."
      },
      {
        boxLabel: "[ ПОДАРУНОК #2 ]",
        headline: "Енергії, ясності та стабільного росту",
        body: "Нехай новий рік принесе міцне здоров'я, внутрішню рівновагу, натхнення для розвитку й справжню свободу вибору. Бажаю, щоб кожен день у 2027-му додавав оптимізму, добрих звісток і приводів пишатися собою, Кириле!"
      },
      {
        boxLabel: "[ ПОДАРУНОК #3 ]",
        headline: "Душевного тепла та яскравих свят",
        body: "Бажаю затишних зимових вечорів, надійних людей поруч, цікавих пригод і щирої радості в кожній миті нового року. Нехай удача тримається поруч, а всі мрії впевнено знаходять свій шлях до реальності. Щасливого 2027 року, Кириле!"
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
