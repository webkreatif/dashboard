"use server";

export async function getHostingDetail(id: string, token: string) {
  const res = await fetch(process.env.BASE_API_URL + "/detail/hosting/" + id, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": process.env.API_KEY!,
      Authorization: token,
    },
  });

  const result = await res.json();

  return result;
}

export async function getContainerStats(
  id: string,
  containerId: string,
  token: string,
) {
  const res = await fetch(
    process.env.BASE_API_URL +
      "/detail/hosting/stats/" +
      id +
      "/" +
      containerId,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
    },
  );

  const result = await res.json();

  return result.data;
}

export async function addPort(
  id: string,
  port: { privatePort: string; publicPort: string },
  token: string,
) {
  const res = await fetch(
    process.env.BASE_API_URL + `/detail/hosting/${id}/addport`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
      body: JSON.stringify({
        privatePort: port.privatePort,
        publicPort: port.publicPort,
      }),
    },
  );

  const result = await res.json();

  return result.data;
}

export async function removePort(id: string, port: string, token: string) {
  const res = await fetch(
    process.env.BASE_API_URL + `/detail/hosting/${id}/removeport`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
      body: JSON.stringify({
        publicPort: port,
      }),
    },
  );

  const result = await res.json();

  return result.data;
}

export type StackAction = "start" | "stop" | "reboot" | "reinstall";

export async function stackActions(
  id: string,
  token: string,
  action: StackAction,
) {
  const res = await fetch(
    process.env.BASE_API_URL + `/detail/hosting/${id}/actions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
        Authorization: token,
      },
      body: JSON.stringify({
        action,
      }),
    },
  );

  const result = await res.json();

  return result.data;
}

export async function getDetail(id: string) {
  const res = await fetch(
    process.env.BASE_API_URL + "/products/hosting/variant/id/" + id,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": process.env.API_KEY!,
      },
    },
  );

  const result = await res.json();

  return result.data;
}
