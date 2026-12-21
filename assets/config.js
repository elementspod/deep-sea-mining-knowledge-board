/* ============================================================================
   config.js: the only file most maintainers ever need to open.
   ========================================================================== */
window.DSM_CONFIG = {

  /* WHERE THE DATA COMES FROM
     Leave all three blank and the page reads the CSV files in the data/ folder.
     That is the default, and it is always safe.

     To read a live Google Sheet instead, publish each tab and paste its link:
       File > Share > Publish to the web > pick the tab > "Comma-separated
       values (.csv)" > Publish. Use THAT link. The ordinary download link is
       blocked by browsers.

     Paste elements and connections together or not at all. The anchors tab is
     optional; if it is blank the copy in data/anchors.csv is used.

     If the sheet cannot be reached, the page falls back to the data/ folder and
     says so at the bottom of the screen, so a sheet outage never blanks the map. */
  sheetUrls: {
    elements:    "https://docs.google.com/spreadsheets/d/e/2PACX-1vSJOkMa-_EqC3YLkUkIpzXitPhywCQhZsDhZdle8Sq4RdfJH6kJsMcjzZmn_fivuYnAVB-bJOTqWEUn/pub?gid=0&single=true&output=csv",
    connections: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSJOkMa-_EqC3YLkUkIpzXitPhywCQhZsDhZdle8Sq4RdfJH6kJsMcjzZmn_fivuYnAVB-bJOTqWEUn/pub?gid=1713692417&single=true&output=csv",
    anchors:     ""
  },

  /* The copy stored with the page. Also the fallback. */
  localData: {
    elements:    "data/elements.csv",
    connections: "data/connections.csv",
    anchors:     "data/anchors.csv"
  },

  /* THE SUGGESTION FORM
     Every entity and relationship has a "Suggest a correction" link that opens
     this Google Form with the "Correct something on the map" choice ticked and
     the entry's name filled in. The entry.NNN numbers are the form's own field
     ids; they only change if those two questions are deleted and re-created. */
  suggestForm: {
    url:         "https://docs.google.com/forms/d/e/1FAIpQLScTSlJYBKpA5re8ZnucSmJ4zM-qgsp_Uy0GoWWuypENRHQVTQ/viewform",
    choiceField: "entry.1404556783",
    choiceValue: "Correct something on the map",
    whichField:  "entry.423135024",

    /* The popup ("Something look off?") sends answers straight into the form.
       It needs the field numbers of these boxes in the form's "Correct
       something on the map" section. To find them: form editor, the three-dot
       menu, "Get pre-filled link", type x in each box, "Get link"; the link
       shows entry.NNN=x for each. pageHistory lists the form's sections the
       answer passes through (0 is the first). Leave whatsWrong blank and the
       links open the form in a new tab instead, with no popup. */
    fields: {
      whatsWrong:  "",   /* "What is wrong, and what should it say?" */
      sourceLink:  "",   /* "Source link" */
      name:        "",   /* "Your name or handle (optional)" */
      pageHistory: ""
    }
  },

  /* THE PUBLIC LIST OF CHANGES (changes.html)
     Leave blank to show the copy in data/changelog.csv. To show the live
     "Change Log" tab instead, publish that tab as CSV (as above) and paste the
     link here. */
  changeLogUrl: "",
  localChangeLog: "data/changelog.csv",

  /* Each visitor's dragged positions and control settings are kept in their own
     browser under this name. Change the number (v1 -> v2) to reset everyone's
     saved layouts, for example after a big restructure of the data. */
  storageKey: "dsm-board-session-v1"
};
