import { describe, expect, it } from "vitest";
import { urlDoProximoCaminho } from "../../src/lib/proximo-caminho";

const BASE = "https://neximob.wdias.tech/auth/callback?code=x";

describe("urlDoProximoCaminho", () => {
  it("leva às páginas do app, com os parâmetros", () => {
    expect(urlDoProximoCaminho("/nova-senha?a=1", BASE).href).toBe("https://neximob.wdias.tech/nova-senha?a=1");
  });

  it.each([null, "", "//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com", "javascript:alert(1)", "/\\"])(
    "volta para a raiz com %j",
    (caminho) => {
      expect(urlDoProximoCaminho(caminho, BASE).href).toBe("https://neximob.wdias.tech/");
    },
  );
});
