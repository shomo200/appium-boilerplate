Feature: Perfecto cloud, iOS connection smoke test

  Scenario: Open a session on the real iOS device and interact with it
    Given a Perfecto session is open
    And the session capabilities are logged
    Then the page source is not empty
    And a screenshot is taken
