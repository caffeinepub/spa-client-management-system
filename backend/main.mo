import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Int "mo:core/Int";

actor {
  type Visit = {
    paymentAmount : Nat;
    packageName : Text;
    therapistName : Text;
    spaCenterName : Text;
    timestamp : Time.Time;
  };

  module Visit {
    public func compare(visit1 : Visit, visit2 : Visit) : Order.Order {
      Int.compare(visit1.timestamp, visit2.timestamp);
    };
  };

  type Client = {
    mobileNumber : Text;
    name : Text;
    visits : [Visit];
  };

  let clients = Map.empty<Text, Client>();

  public shared ({ caller }) func addClient(mobileNumber : Text, name : Text) : async () {
    if (clients.containsKey(mobileNumber)) {
      Runtime.trap("Client already exists");
    };
    let newClient = {
      mobileNumber;
      name;
      visits = [];
    };
    clients.add(mobileNumber, newClient);
  };

  public shared ({ caller }) func addVisit(mobileNumber : Text, paymentAmount : Nat, packageName : Text, therapistName : Text, spaCenterName : Text) : async () {
    let currentClient = switch (clients.get(mobileNumber)) {
      case (null) { Runtime.trap("Client not found") };
      case (?client) { client };
    };

    let newVisit = {
      paymentAmount;
      packageName;
      therapistName;
      spaCenterName;
      timestamp = Time.now();
    };

    let updatedVisits = currentClient.visits.concat([newVisit]);
    let updatedClient = {
      mobileNumber = currentClient.mobileNumber;
      name = currentClient.name;
      visits = updatedVisits;
    };

    clients.add(mobileNumber, updatedClient);
  };

  public query ({ caller }) func getVisits(mobileNumber : Text) : async [Visit] {
    switch (clients.get(mobileNumber)) {
      case (null) { Runtime.trap("Client not found") };
      case (?client) {
        client.visits.sort();
      };
    };
  };

  public query ({ caller }) func getClient(mobileNumber : Text) : async Client {
    switch (clients.get(mobileNumber)) {
      case (null) { Runtime.trap("Client not found") };
      case (?client) { client };
    };
  };
};
