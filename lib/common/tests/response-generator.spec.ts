/**
 * Copyright (c) 2020, 2021 Oracle and/or its affiliates.  All rights reserved.
 * This software is dual-licensed to you under the Universal Permissive License (UPL) 1.0 as shown at https://oss.oracle.com/licenses/upl or Apache License 2.0 as shown at http://www.apache.org/licenses/LICENSE-2.0. You may choose either license.
 */

import { composeResponse } from "../../common/";
import { expect } from "chai";

describe("Test Request Generator ", () => {
  const OPC_REQUEST_ID = "sample-request-id";
  const OPC_WORK_REQUEST_ID = "sample-work-request-id";
  it("should compose response properly ", function() {
    const sdkResponse = composeResponse({
      responseObject: <TestResponse>{},
      responseHeaders: [
        {
          value: OPC_WORK_REQUEST_ID,
          key: "opcWorkRequestId",
          dataType: "string"
        },
        {
          value: OPC_REQUEST_ID,
          key: "opcRequestId",
          dataType: "string"
        }
      ]
    });
    expect(sdkResponse.opcRequestId).equals(OPC_REQUEST_ID);
    expect(sdkResponse.opcWorkRequestId).equals(OPC_WORK_REQUEST_ID);
  });

  it("decodes each entry of a model-valued map response", async function() {
    const response = new Response(
      '{"one":{"wire_name":"first"},"two":{"wire_name":"second"},"__proto__":{"wire_name":"third"}}'
    );
    const sdkResponse = composeResponse({
      responseObject: {} as { entries: { [key: string]: { wireName: string } } },
      responseHeaders: [],
      body: await response.json(),
      bodyKey: "entries",
      bodyModel: {
        getDeserializedJsonObj: (value: { wire_name: string }) => ({ wireName: value.wire_name })
      },
      type: "{ [key: string]: model.Entry }"
    });
    expect(sdkResponse.entries).to.deep.equal({
      one: { wireName: "first" },
      two: { wireName: "second" },
      ["__proto__"]: { wireName: "third" }
    });
    expect(Object.getPrototypeOf(sdkResponse.entries)).to.equal(Object.prototype);
    expect(Object.getOwnPropertyDescriptor(sdkResponse.entries, "__proto__")).to.deep.equal({
      value: { wireName: "third" },
      enumerable: true,
      writable: true,
      configurable: true
    });
  });

  it("preserves native JSON values in a map response with no value decoder", async function() {
    const values = {
      flag: false,
      count: 0,
      text: "",
      list: [1, null],
      nested: { flag: true },
      missing: null
    };
    for (const entries of [{}, values]) {
      const response = new Response(JSON.stringify(entries));
      const sdkResponse = composeResponse({
        responseObject: {} as { entries: typeof entries },
        responseHeaders: [],
        body: await response.json(),
        bodyKey: "entries",
        type: "{ [key: string]: model.PropertyValue; }"
      });
      expect(sdkResponse.entries).to.deep.equal(entries);
    }
  });
});

class TestResponse {
  "opcWorkRequestId": string;
  "opcRequestId": string;
}
