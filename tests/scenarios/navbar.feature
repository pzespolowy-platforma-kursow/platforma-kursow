Feature: Navbar

    Jako użytkownik
    Chcę mieć dostęp do nawigacji za pomocą paska nawigacyjnego
    Aby łatwo poruszać się po różnych sekcjach aplikacji.

    Scenario: Użytkownik jest zalogowany
        Given użytkownik jest zalogowany.
        When użytkownik patrzy na pasek nawigacyjny
        Then powinien zobaczyć linki do "Start" i "Kursy"
        And przycisk "Zaloguj się" nie powinien być widoczny
        And powinien widzieć ikonę profilu użytkownika.

    Scenario: Użytkownik nie jest zalogowany
        Given użytkownik nie jest zalogowany.
        When użytkownik patrzy na pasek nawigacyjny
        Then powinien zobaczyć linki do "Kursy"
        And "Start" nie powinien być widoczny
        And powinien widzieć przycisk "Zaloguj się"
        And ikona profilu użytkownika nie powinna być widoczna.

    Scenario: Nawigacja do strony głównej
        Given użytkownik jest na dowolnej stronie aplikacji.
        When użytkownik klika link "Kursy" na pasku nawigacyjnym
        Then powinien zostać przekierowany na stronę główną.

    Scenario: Nawigacja do strony logowania
        Given użytkownik jest na dowolnej stronie aplikacji.
        When użytkownik klika przycisk "Zaloguj się" na pasku na
        Then powinien zostać przekierowany na stronę logowania.