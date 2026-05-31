class QuizAnswer {
  id?: number;
  text: string;
  isCorrect: boolean;
  destroy?: boolean;

  constructor(text: string, isCorrect: boolean, id?: number) {
    this.text = text;
    this.isCorrect = isCorrect;
    this.id = id;
  }
}
/**
 * Klasa przechowująca informacje na temat pytania quizu
 */
class QuizQuestion {
  id?: number;
  awardedPoints: number;
  answers: QuizAnswer[];
  isMultipleChoice: boolean = false;
  text: string = "";
  destroy?: boolean;
  //
  multipleChoiceAwardPartiallyCorrect: boolean = false;
  /**
   *
   * @param awardedPoints Ilość przyznanych punktów za poprawną odpowiedź
   * @param answers Możliwe odpowiedzi
   * @param isMultipleChoice Czy pytanie jest wielokrotnego wyboru. Jeżeli nie wystarczy wybrać jedną poprawną odpowiedź, w przeciwnym razie należy wybrać wszystkie poprawne odpowiedzi, aby otrzymać komplet punktów. Domyślnie fałsz.
   */
  constructor(
    awardedPoints: number,
    answers: QuizAnswer[],
    isMultipleChoice: boolean = false,
    text: string = "",
    multipleChoiceAwardPartiallyCorrect: boolean = false,
    id?: number,
  ) {
    this.awardedPoints = awardedPoints;
    this.answers = answers;
    this.isMultipleChoice = isMultipleChoice;
    this.multipleChoiceAwardPartiallyCorrect =
      multipleChoiceAwardPartiallyCorrect;
    this.text = text;
    this.id = id;
  }

  /**
   * Losuje kolejność listy odpowiedzi.
   * @returns Tablica pytań o losowej kolejności.
   */

  randomizeQuestions(): QuizAnswer[] {
    const shuffled = [...this.answers];
    for (let i = 0; i < shuffled.length; i++) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

class Quiz {
  private _minimumPointsRequired?: number;
  private _minimumPercentageRequired?: number;
  private _isPercentageMode: boolean = false;
  private _isNew: boolean = false;

  questions: QuizQuestion[];

  /**
   *
   * @param questions Pytania quizu
   * @param minimumPointsRequired Wymagane punkty do zaliczenia Quizu. Ma priorytet nad minimumPercentageRequired.
   * @param minimumPercentageRequired Wymagany procent punktów do zaliczenia quizu. Domyślnie 100%.
   */
  constructor(
    questions: QuizQuestion[],
    isNew: boolean,
    minimumPercentageRequired: number = 100.0,
    minimumPointsRequired?: number,
  ) {
    this.questions = questions;
    this._isNew = isNew;
    if (minimumPointsRequired == undefined) {
      this.minimumPercentageRequired = minimumPercentageRequired;
    } else {
      this.minimumPointsRequired = minimumPointsRequired;
    }
  }

  /**
   * Oblicza maksymalną ilość punktów możliwą do uzyskania w Quizie.
   */
  get maxPoints() {
    let sum = 0.0;
    for (let question of this.questions) {
      sum += question.awardedPoints;
    }
    return sum;
  }

  get minimumPercentageRequired() {
    if (this._isPercentageMode) {
      return this._minimumPercentageRequired!;
    } else {
      return (100.0 * this._minimumPointsRequired!) / this.maxPoints;
    }
  }
  set minimumPercentageRequired(value: number) {
    this._minimumPercentageRequired = value;
    this._isPercentageMode = true;
  }

  get minimumPointsRequired() {
    if (!this._isPercentageMode) return this._minimumPointsRequired!;
    else {
      return (this.maxPoints * this._minimumPercentageRequired!) / 100;
    }
  }

  set minimumPointsRequired(value: number) {
    this._minimumPointsRequired = value;
    this._isPercentageMode = false;
  }

  get isNew() {
    return this._isNew;
  }

  get isPercentageMode() {
    return this._isPercentageMode;
  }

  /**
   * Losuje kolejność tablicy pytań.
   * @returns Tablica pytań w losowej kolejności.
   */

  randomizeQuestions(): QuizQuestion[] {
    const shuffled = [...this.questions];
    for (let i = 0; i < shuffled.length; i++) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  shallowCopy() {
    if (this._isPercentageMode) {
      return new Quiz(
        this.questions,
        this._isNew,
        this._minimumPercentageRequired ?? 100,
      );
    } else {
      return new Quiz(
        this.questions,
        this._isNew,
        100,
        this._minimumPointsRequired,
      );
    }
  }
}

export { QuizAnswer, QuizQuestion, Quiz };
