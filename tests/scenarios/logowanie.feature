Feature: Sterowanie sesją użytkownika

    Jako zarejestrowany użytkownik
    Chcę móc logować się i wylogowywać ze swojego konta
    Aby uzyskać dostęp do funkcji dostępnych tylko dla zalogowanych użytkowników

    Scenario: Poprawny login
        Given użytkownik znajduje się na stronie logowania
        When wprowadza poprawne dane logowania
        And klika przycisk "Zaloguj się"
        Then powinien zostać przekierowany na stronę Dashboard, zakładkę "Aktywne kursy"
    
    Scenario: Niepoprawny login
        Given użytkownik znajduje się na stronie logowania
        When wprowadza niepoprawny login
        And klika przycisk "Zaloguj się"
        Then powinien zobaczyć komunikat o błędzie "Nieprawidłowy login"
    
    Scenario: Niepoprawne hasło
        Given użytkownik znajduje się na stronie logowania
        When wprowadza poprawny login i niepoprawne hasło
        And klika przycisk "Zaloguj się"
        Then powinien zobaczyć komunikat o błędzie "Nieprawidłowe hasło"

    Scenario: Wylogowanie użytkownika
        Given użytkownik jest zalogowany
        When Rozwija ikonę ludzika na pasku nawigacyjnym, a następnie klika przycisk "Wyloguj się"
        Then użytkownik powinien zostać wylogowany
        And powinien zostać przekierowany na stronę główną