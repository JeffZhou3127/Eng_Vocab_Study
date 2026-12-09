import { vocabLists1To6Sentences } from "./contextSentencesLists1-6.js";

// Example sentences for the Context quiz, keyed by study set slug and then by
// the word as written in the CSV. The vocab word in each sentence is wrapped
// in [brackets].
// - `correct` sentences use the word properly. Besides the usage questions,
//   they are used for fill in the blank and for the in-context synonym, root
//   and definition questions, so write the word exactly as it is spelled in
//   the CSV (any capitalization), not an inflected form.
// - `incorrect` sentences misuse it: the wrong meaning or the wrong part of speech.
// Aim for about 7 correct and 6 incorrect sentences per word, so each question
// type has around 100 questions. Words with no entry are left out of the
// sentence-based questions.
// A word with several senses (see parseAllVocabCsv) writes each correct
// sentence as { sense, text }, with the sense numbered as in the CSV.
export const contextSentences = {
  Vocab_List_5: {
    Facetious: {
      correct: [
        "His [facetious] remarks during the funeral offended the grieving family.",
        "She was only being [facetious] when she said she would quit school to join the circus.",
        "The teacher did not appreciate his [facetious] answer to a serious question.",
        "Please don't be [facetious]; this is an important meeting.",
        "Her [facetious] comment about the burnt dinner made the cook frown.",
        "He gave a [facetious] reply when the coach asked why he was late.",
        "The comedian's [facetious] tone seemed out of place at the memorial.",
      ],
      incorrect: [
        "The [facetious] judge read the grim verdict without a trace of humor.",
        "He told the joke with great [facetious].",
        "The doctor delivered the tragic news in a solemn, [facetious] voice.",
        "The [facetious] textbook contained nothing but dry facts and figures.",
        "She [facetious] her way out of trouble with the principal.",
        "The [facetious] of his joke annoyed everyone at the table.",
      ],
    },
    Fallacious: {
      correct: [
        "The lawyer exposed the [fallacious] reasoning behind the witness's claim.",
        "The ad made [fallacious] promises about losing weight overnight.",
        "The rumor was based on a [fallacious] report that had already been retracted.",
        "Scientists showed that the old theory rested on [fallacious] assumptions.",
        "His [fallacious] claim that he had won the race fooled no one.",
        "Don't trust that [fallacious] headline; the article says something completely different.",
        "The debate coach taught us how to spot [fallacious] arguments.",
      ],
      incorrect: [
        "Her [fallacious] account of the accident matched every piece of evidence.",
        "The salesman tried to [fallacious] his customers into buying a broken car.",
        "The scientist's [fallacious] data was checked and proven completely accurate.",
        "We admired the judge for her [fallacious] and honest ruling.",
        "His [fallacious] was obvious to everyone in the courtroom.",
        "The report was written very [fallacious], so nobody believed it.",
      ],
    },
    Foible: {
      correct: [
        "Being late to every meeting was his only real [foible].",
        "Her habit of humming while she reads is a harmless [foible].",
        "Everyone has a [foible] or two, so don't be too hard on yourself.",
        "His one [foible] was that he always forgot people's names.",
        "The author gives each character a small [foible] to make them feel real.",
        "Talking too loudly on the phone is her most annoying [foible].",
        "Mom laughed off Dad's [foible] of losing his keys every morning.",
      ],
      incorrect: [
        "Her greatest [foible] was the unshakable honesty that everyone admired.",
        "He [foibled] his way through the exam without studying.",
        "The bridge collapsed because of a massive [foible] in its steel frame.",
        "His kindness and courage were his finest [foible].",
        "She was a very [foible] person who often forgot things.",
        "Try not to [foible] when you give your speech.",
      ],
    },
    Foppish: {
      correct: [
        "The [foppish] young man spent an hour adjusting his silk cravat.",
        "His [foppish] fussing over his hair made him late for every party.",
        "With his velvet coat and perfumed gloves, he looked thoroughly [foppish].",
        "The movie's [foppish] villain cared more about his wig than his evil plans.",
        "His friends teased him for his [foppish] habit of checking every mirror he passed.",
        "The [foppish] courtier changed his outfit three times a day.",
        "Some found his [foppish] style charming, while others found it ridiculous.",
      ],
      incorrect: [
        "The [foppish] farmer wore muddy overalls and never once looked in a mirror.",
        "He dressed for the ball with great [foppish].",
        "The [foppish] hiker wore the same torn jacket for ten years without caring.",
        "He was too [foppish] to care what he wore to the party.",
        "He liked to [foppish] in front of the mirror before school.",
        "The [foppish] strutted into the ballroom in a lace collar.",
      ],
    },
    Forbear: {
      correct: [
        "I had to [forbear] from laughing when the teacher tripped over the cord.",
        "She chose to [forbear] from replying to the rude comment.",
        "The judge asked the crowd to [forbear] from cheering during the trial.",
        "I will [forbear] from mentioning his mistake in front of the class.",
        "It took all her patience to [forbear] from interrupting the speaker.",
        "We should [forbear] from judging others too quickly.",
        "The soldiers were ordered to [forbear] from firing until dawn.",
      ],
      incorrect: [
        "Unable to wait a moment longer, he decided to [forbear] and tore open every present.",
        "The [forbear] crowd waited quietly outside the gates.",
        "Unable to control his temper, he chose to [forbear] by yelling at everyone.",
        "She decided to [forbear] her opinion loudly and often.",
        "She spoke [forbear] about the problem.",
        "It was a very [forbear] decision.",
      ],
    },
    Foreordain: {
      correct: [
        "Many ancient myths claim that the gods [foreordain] every hero's fate.",
        "Some people believe that the stars [foreordain] the course of our lives.",
        "The prophecy seemed to [foreordain] the fall of the kingdom.",
        "The old legend says the oracle could [foreordain] the fate of every child.",
        "Some religions teach that God did [foreordain] everything that happens.",
        "Did fate [foreordain] that they would meet on that train?",
        "The storyteller claimed the heavens [foreordain] which kings will rise.",
      ],
      incorrect: [
        "We will [foreordain] the winner after the votes are counted tomorrow.",
        "The [foreordain] of the match surprised everyone in the stadium.",
        "Looking back on yesterday, we will [foreordain] what went wrong.",
        "The committee met after the game to [foreordain] the final score.",
        "His [foreordain] future was set in stone.",
        "She spoke [foreordain] about her plans.",
      ],
    },
    Formidable: {
      correct: [
        "The [formidable] army made the villagers flee in terror.",
        "She faced a [formidable] opponent in the final round of the tournament.",
        "The castle's [formidable] walls discouraged any attack.",
        "The champion boxer was a [formidable] sight in the ring.",
        "Climbing the icy peak was a [formidable] challenge.",
        "The [formidable] storm forced the whole town to evacuate.",
        "Her [formidable] reputation made rival lawyers nervous.",
      ],
      incorrect: [
        "The tiny, [formidable] kitten made everyone smile and relax.",
        "The general addressed his troops with great [formidable].",
        "The [formidable] puppy rolled over and begged to have its belly rubbed.",
        "The test was so [formidable] that everyone finished it in five minutes without effort.",
        "The knight tried to [formidable] his enemies.",
        "His [formidable] scared the children.",
      ],
    },
    Fraternal: {
      correct: [
        "The two brothers shared a strong [fraternal] bond.",
        "[Fraternal] twins do not look exactly alike.",
        "The [fraternal] rivalry between the two brothers lasted their whole lives.",
        "He felt a [fraternal] duty to protect his younger brother.",
        "The brothers' [fraternal] loyalty never wavered.",
        "The members of the club treated one another with [fraternal] affection.",
        "Their [fraternal] resemblance made it obvious they were brothers.",
      ],
      incorrect: [
        "The mother felt a deep [fraternal] love for her only daughter.",
        "He [fraternaled] with his teammates after the game.",
        "Her [fraternal] grandmother baked cookies for her every Sunday.",
        "The [fraternal] mother kissed her newborn daughter goodnight.",
        "The two brothers [fraternal] every weekend.",
        "His [fraternal] was the oldest of five boys.",
      ],
    },
    Fruition: {
      correct: [
        "After years of planning, her dream finally came to [fruition].",
        "The orchard's [fruition] came late this year because of the cold spring.",
        "The scientist's research finally came to [fruition] with a new vaccine.",
        "It took ten years for the architect's vision to reach [fruition].",
        "Their hard work was brought to [fruition] when the store opened.",
        "The [fruition] of her plan earned her a promotion.",
        "Few childhood dreams ever reach full [fruition].",
      ],
      incorrect: [
        "Their plan reached [fruition] when it was abandoned on the very first day.",
        "The gardener [fruitioned] the apple trees every spring.",
        "The [fruition] of the project was its complete failure.",
        "He ate a bowl of [fruition] for breakfast.",
        "The [fruition] tree was heavy with apples.",
        "Their dreams finally [fruition] last year.",
      ],
    },
    Garrulous: {
      correct: [
        "The [garrulous] passenger talked for the entire five-hour flight.",
        "My [garrulous] neighbor kept me at the door for an hour with gossip.",
        "The [garrulous] barber told us his whole life story during one haircut.",
        "After two cups of coffee, Grandpa became quite [garrulous].",
        "The [garrulous] tour guide never let anyone else speak.",
        "Her [garrulous] aunt called every night and talked for hours.",
        "The usually shy boy grew [garrulous] once the topic turned to dinosaurs.",
      ],
      incorrect: [
        "The [garrulous] student barely said a word all year.",
        "His constant [garrulous] filled the quiet room.",
        "The [garrulous] monk had kept a vow of silence for ten years.",
        "He was so [garrulous] that he answered every question with a single nod.",
        "She [garrulous] on the phone all evening.",
        "The [garrulous] of the crowd drowned out the speaker.",
      ],
    },
    Gesticulate: {
      correct: [
        "Some people [gesticulate] a lot when they tell a story.",
        "He began to [gesticulate] wildly to get the driver's attention.",
        "The conductor began to [gesticulate] at the noisy audience.",
        "When excited, she tends to [gesticulate] with both hands.",
        "The tourists had to [gesticulate] to order food because they did not speak the language.",
        "Speakers often [gesticulate] to emphasize their main points.",
        "The angry driver started to [gesticulate] at the car that cut him off.",
      ],
      incorrect: [
        "The chef will [gesticulate] the soup for an hour before serving it.",
        "She made a [gesticulate] toward the door.",
        "Please [gesticulate] the dough for ten minutes before baking it.",
        "He used a calculator to [gesticulate] the total cost.",
        "His [gesticulate] were wild and dramatic.",
        "She gave a very [gesticulate] speech.",
      ],
    },
    Gratuitous: {
      correct: [
        "The hotel offered a [gratuitous] breakfast to all of its guests.",
        "The volunteers gave [gratuitous] help to the flood victims.",
        "The museum offers [gratuitous] tours on the first Sunday of every month.",
        "The volunteer lawyer provided [gratuitous] advice to families in need.",
        "We were surprised by the [gratuitous] dessert the waiter brought us.",
        "The company handed out [gratuitous] samples at the fair.",
        "Her [gratuitous] service at the shelter earned her an award.",
      ],
      incorrect: [
        "The [gratuitous] repair cost me five hundred dollars.",
        "She thanked him warmly for his [gratuitous].",
        "The [gratuitous] concert tickets cost two hundred dollars each.",
        "He was paid a large salary for his [gratuitous] work.",
        "The store will [gratuitous] every customer a free gift.",
        "They gave the food away [gratuitous].",
      ],
    },
    Gregarious: {
      correct: [
        "Being [gregarious], she loved hosting big parties.",
        "Dolphins are [gregarious] animals that live in large pods.",
        "The [gregarious] host greeted every guest by name.",
        "Sheep are [gregarious] creatures that stay together in flocks.",
        "His [gregarious] personality made him the life of the party.",
        "The [gregarious] new student made friends on her very first day.",
        "Wolves are [gregarious] and hunt in packs.",
      ],
      incorrect: [
        "The [gregarious] hermit avoided all human contact for decades.",
        "His natural [gregarious] made him popular at school.",
        "The [gregarious] cat hid under the bed whenever visitors came.",
        "Being [gregarious], he preferred to spend every weekend completely alone.",
        "She [gregarious] with everyone at the party.",
        "The [gregarious] of the group welcomed every new member.",
      ],
    },
    Guileless: {
      correct: [
        "The [guileless] child believed every story she was told.",
        "His [guileless] smile showed he had no idea he was being tricked.",
        "Her [guileless] questions made it clear she had never heard of the scandal.",
        "The puppy's [guileless] eyes melted everyone's heart.",
        "He was too [guileless] to suspect that his friends were planning a surprise.",
        "The [guileless] tourist handed his wallet to the stranger without a second thought.",
        "Her [guileless] honesty was refreshing in a city full of schemers.",
      ],
      incorrect: [
        "The [guileless] con artist cheated dozens of people out of their savings.",
        "She answered every question with complete [guileless].",
        "The [guileless] spy fooled three governments with his clever lies.",
        "With a sly, [guileless] grin, the fox plotted to trick the farmer.",
        "He [guileless] answered every question.",
        "Her [guileless] was obvious to everyone.",
      ],
    },
    Gynecocracy: {
      correct: [
        "In the novel, the island is ruled by a [gynecocracy] of powerful queens.",
        "Historians debate whether a true [gynecocracy] has ever existed.",
        "The ancient legend described a [gynecocracy] where queens made every law.",
        "Under the [gynecocracy], only women could serve on the ruling council.",
        "The science fiction story imagined a future [gynecocracy] on Mars.",
        "Some anthropologists have studied societies that resembled a [gynecocracy].",
        "In that kingdom, a long [gynecocracy] passed power from mother to daughter.",
      ],
      incorrect: [
        "The council of old men formed a strict [gynecocracy].",
        "The [gynecocracy] queen ruled her land wisely.",
        "The king and his sons ruled the land as a [gynecocracy].",
        "The [gynecocracy] was a government made up entirely of men.",
        "She hoped to [gynecocracy] the entire country.",
        "The queen ruled [gynecocracy] for forty years.",
      ],
    },
  },
};

// Vocab Lists 1-6 spells its words in lowercase. Its List 5 words reuse Vocab
// List 5's sentences.
const withLowercaseWords = (sentences) =>
  Object.fromEntries(Object.entries(sentences).map(([word, value]) => [word.toLowerCase(), value]));

contextSentences["Vocab_Lists_1-6"] = {
  ...withLowercaseWords(contextSentences.Vocab_List_5),
  ...vocabLists1To6Sentences,
};

// The sentences for one word of a set, or null if it has none.
export const getContextSentences = (slug, word) => contextSentences[slug]?.[word] ?? null;
