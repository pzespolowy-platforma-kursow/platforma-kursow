Feature: Rejestracja
    Jako użytkownik
    Chcę móc zarejestrować się na stronie
    Aby uzyskać dostęp do funkcji dostępnych tylko dla zarejestrowanych użytkowników

    Scenario: Poprawna rejestracja
        Given użytkownik znajduje się na stronie rejestracji
        When wprowadza poprawne dane rejestracyjne
        And klika przycisk "Zarejestruj się"
        Then powinien zostać przekierowany na stronę Dashboard
        And powinien być zalogowany (widoczny baner użytkownika lub jego imię)
    
    Scenario: Rejestracja z już istniejącym loginem
        Given użytkownik znajduje się na stronie rejestracji
        When wprowadza dane rejestracyjne z już istniejącym loginem
        And klika przycisk "Zarejestruj się"
        Then powinien zobaczyć komunikat o błędzie
    