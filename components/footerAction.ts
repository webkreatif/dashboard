"use server";

export async function getStatus() {
  try {
    const req = await fetch(
      "https://uptime.webkreatif.id/api/status-page/heartbeat/services",
    );

    const res = (await req.json()) as unknown as {
      heartbeatList: {
        [key: string]: {
          status: number;
        }[];
      };
    };

    let status = true;

    for (const element of Object.keys(res.heartbeatList)) {
      if (res.heartbeatList[element].pop()?.status !== 1) {
        status = false;
        break;
      }
    }

    return status;
  } catch (error) {
    return false;
  }
}
