/** Waits for something to appear on screen get 5 seconds instead of 1, which a busy computer can pass. */
import { configure } from "@testing-library/preact";

configure({ asyncUtilTimeout: 5000 });
