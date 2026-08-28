import { createContext, useContext, useReducer } from "react";

export const GENERIC_ACTIONS = [
  {
    id: "call_1930",
    title: "Call 1930",
    description: "India's national financial cyber-fraud helpline. Calling quickly increases the chance of freezing fraudulent transactions.",
    type: "citizen_action",
    url: "tel:1930",
    simulated: false,
  },
  {
    id: "contact_bank",
    title: "Report to your bank",
    description: "Report the unauthorized transaction to your bank using their verified official fraud-reporting channel.",
    type: "citizen_action",
    url: null,
    simulated: true,
  },
  {
    id: "preserve_evidence",
    title: "Preserve evidence",
    description: "Secure all evidence before it disappears: transaction SMS, suspicious link, screenshots, call recordings, UTR/reference number.",
    type: "citizen_action",
    url: null,
    simulated: false,
  },
  {
    id: "cybercrime_portal",
    title: "File on cybercrime.gov.in",
    description: "India's official National Cyber Crime Reporting Portal. Golden Hour prepares your structured report for submission here.",
    type: "citizen_action",
    url: "https://cybercrime.gov.in",
    simulated: false,
  }
];

const initialState = {
  // Screen tracking
  screen: "input", // input | actnow | report | submission | timeline

  // Input
  statement: "",

  // Triage state (Parallel AI Architecture)
  triageRequestId: null,
  triageEnriching: false,
  triageReady: false,
  triageFailed: false,
  
  // Triage result
  incident: null,
  actions: [],

  // Citizen actions taken (for timeline)
  citizenActionsTaken: [],

  // Report
  transactionReference: "",
  draftText: "",
  draftLoading: false,
  draftEdited: false,

  // Submission
  referenceId: null,
  submitting: false,
  submitError: null,

  // Timeline
  timeline: null,
  timelineLoading: false,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_STATEMENT":
      return { ...state, statement: action.payload };

    case "ACTNOW_IMMEDIATE":
      return {
        ...state,
        screen: "actnow",
        triageRequestId: action.payload.requestId,
        triageEnriching: true,
        triageReady: false,
        triageFailed: false,
        actions: GENERIC_ACTIONS,
        incident: null,
      };

    case "TRIAGE_ENRICH_SUCCESS":
      // Race condition protection
      if (state.triageRequestId !== action.payload.requestId) return state;
      return {
        ...state,
        triageEnriching: false,
        triageReady: true,
        incident: action.payload.data.incident,
        actions: action.payload.data.actions,
      };

    case "TRIAGE_ENRICH_FAIL":
      // Race condition protection
      if (state.triageRequestId !== action.payload.requestId) return state;
      return { 
        ...state, 
        triageEnriching: false, 
        triageFailed: true 
      };

    case "CITIZEN_ACTION_TAKEN":
      if (state.citizenActionsTaken.includes(action.payload)) return state;
      return {
        ...state,
        citizenActionsTaken: [...state.citizenActionsTaken, action.payload],
      };

    case "GO_TO_REPORT":
      return { ...state, screen: "report" };

    case "SET_TRANSACTION_REF":
      return { ...state, transactionReference: action.payload };

    case "DRAFT_START":
      return { ...state, draftLoading: true };

    case "DRAFT_SUCCESS":
      return {
        ...state,
        draftLoading: false,
        draftText: action.payload.draft_text,
      };

    case "SET_DRAFT_TEXT":
      return { ...state, draftText: action.payload, draftEdited: true };

    case "SUBMIT_START":
      return { ...state, submitting: true, submitError: null };

    case "SUBMIT_SUCCESS":
      return {
        ...state,
        submitting: false,
        referenceId: action.payload.reference_id,
        screen: "submission",
      };

    case "SUBMIT_ERROR":
      return { ...state, submitting: false, submitError: action.payload };

    case "TIMELINE_START":
      return { ...state, timelineLoading: true };

    case "TIMELINE_SUCCESS":
      return {
        ...state,
        timelineLoading: false,
        timeline: action.payload,
        screen: "timeline",
      };

    case "SET_SCREEN":
      return { ...state, screen: action.payload };

    case "RESET":
      return { ...initialState };

    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
