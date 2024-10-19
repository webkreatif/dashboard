"use server"

export interface Data {
    ticket: Ticket;
    messages: Message[];
    users: User[];
}

export interface Message {
    id: string;
    userid: string;
    type: string;
    datecreated: Date;
    format: string;
    message: string;
    visibility: null;
}

export interface Ticket {
    id: string;
    owner_contactid: string;
    owner_email: string;
    owner_name: string;
    departmentid: string;
    status: string;
    tags: any[];
    code: string;
    channel_type: string;
    date_created: Date;
    date_changed: Date;
    last_activity: Date;
    last_activity_public: Date;
    public_access_urlcode: string;
    subject: string;
    custom_fields: any[];
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar_url: string;
}

export async function getTicketDetail(token: string, id: string): Promise<Data | null> {
    const res = await fetch(process.env.BASE_API_URL + `/user/tickets/${id}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: token,
            "X-Api-Key": process.env.API_KEY!,
        },
    });

    if (res.ok) {
        const data = await res.json();

        return data.data as Data;
    }

    return null;
}