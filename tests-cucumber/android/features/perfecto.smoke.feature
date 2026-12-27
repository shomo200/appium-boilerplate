Feature: Perfecto cloud, connection smoke test

  Scenario: Open a session on the device and interact with it
    Given a Perfecto session is open
    And the session capabilities are logged
    Then the foreground app is Settings
    And a screenshot is taken
    When the HOME key is pressed and the device leaves Settings
