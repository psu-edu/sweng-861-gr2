Pull requests into SWENG-861-gr2 require the following. Submitter and reviewer should :white_check_mark: when done. For items that are not-applicable, note it's not-applicable by striking through the checkbox text.

 

Prepend your PR title like `KAN-<Jira number>: <title>`, and include all tickets if the PR covers more than one, e.g. `KAN-1, KAN-2: <title>`. If the PR is not related to a Jira task, just give it a descriptive title.

 

Sections should be removed as needed depending on the PR. For example, the feature demo section should be removed for hotfixes and the hotfix sections should be removed for feature additions. This text above "Description" should also be removed once the template has been completed.

 

When assigning a reviewer, tag their GitHub username in the reviewer checklist section below.

 

# Description

 

Jira Ticket: [KAN-###](https://psu-group2.atlassian.net/browse/KAN-###)



Write out a concise summary of this pull request and what it addresses.

 

## (Feature) Demo/Screenshots

 

Insert demo video or photos for a new or updated feature or capability.

 

## (Hotfix) How to Replicate

 

Insert steps for how to replicate the bug this PR addresses.

 

## (Hotfix) Solution

 

Insert description for the solution this PR implements to address the bug.

 

## Important Changes

 

Please list important files (meaning substantial or integral to the PR) along with a list of the general changes that should be highlighted for reviewers.

 

`example_file.js`

 

- Example change (ex: refactored import function)

 

## Testing Recommendations

 

Please list any recommendations regarding what reviewers should test and if there is any specific guidance on how to test certain aspects of the PR. Be sure to mention edge cases that should be tried, particularly in the UI.

 

# Checklists

 

**Submitter:**

 

- [ ] This PR describes why these changes were made.

- [ ] This PR is into the correct branch.

- [ ] This PR includes the correct JIRA ticket reference.

- [ ] Code diff has been reviewed (it **does not** contain: additional white space, not applicable code changes, debug statements, etc.)

- [ ] If UI changes have been made, Chrome Dev Tools Lighthouse accessibility test has been executed to ensure no 508 issues were introduced.

- [ ] Tests are included and test edge cases

- [ ] Tests have been run locally and pass


 

@ :

 

- [ ] Code is maintainable and reusable, reuses existing code and infrastructure where appropriate, and accomplishes the task’s purpose

- [ ] The tests appropriately test the new code, including edge cases

- [ ] You have tried to break the code

- [ ] If applicable, you have tested changes against a large database, and considered possible performance regressions

- [ ] Tested all recommendations listed in the "Testing Recommendations" section. The application behaves as expected with this PR

 
